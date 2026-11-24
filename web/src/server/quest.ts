"use server";

import { z } from "zod";
import { addDays, computeStreak, isQuestComplete, localDate, secondsToLocalMidnight, type Flame, type QuestTaskId } from "@/lib/streak";
import { supabaseServer } from "@/lib/supabase/server";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };
type SB = Awaited<ReturnType<typeof supabaseServer>>;

export type QuestState = {
  today: string; // user's local date
  tasks: Record<QuestTaskId, boolean>;
  flame: Flame;
  current: number;
  best: number;
  secondsLeft: number; // until the user's local midnight
  /** this month: local date → flame result for completed days (missed past days = "out") */
  month: Record<string, "lit" | "out">;
};

async function ctx() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("unauthenticated");
  const p = await sb.from("profiles").select("timezone").maybeSingle();
  const tz = p.data?.timezone || "Asia/Bangkok";
  const now = new Date(); // server clock only
  return { sb, uid: data.user.id, tz, now, today: localDate(now, tz) };
}

async function workoutDone(sb: SB, day: string) {
  const r = await sb.from("workout_sessions").select("id", { count: "exact", head: true }).eq("local_date", day).eq("status", "completed");
  return (r.count ?? 0) > 0;
}

/** Re-evaluates one local day and stores completed_at accordingly (idempotent). */
async function settle(sb: SB, uid: string, day: string) {
  const row = await sb.from("quest_days").select("walk, stretch, completed_at").eq("local_date", day).maybeSingle();
  const tasks = { workout: await workoutDone(sb, day), walk: !!row.data?.walk, stretch: !!row.data?.stretch };
  const complete = isQuestComplete(tasks);
  if (complete && !row.data?.completed_at) {
    await sb.from("quest_days").upsert({ user_id: uid, local_date: day, walk: tasks.walk, stretch: tasks.stretch, completed_at: new Date().toISOString() });
  } else if (!complete && row.data?.completed_at) {
    await sb.from("quest_days").update({ completed_at: null }).eq("local_date", day);
  }
  return tasks;
}

async function buildState(sb: SB, uid: string, tz: string, now: Date, today: string): Promise<QuestState> {
  const tasks = await settle(sb, uid, today);
  const since = addDays(today, -400);
  const hist = await sb.from("quest_days").select("local_date").gte("local_date", since).not("completed_at", "is", null);
  const done = new Set((hist.data ?? []).map((r) => r.local_date as string));
  const { flame, current, best } = computeStreak(done, today);
  const month: QuestState["month"] = {};
  const first = `${today.slice(0, 8)}01`;
  for (let d = first; d < today; d = addDays(d, 1)) month[d] = done.has(d) ? "lit" : "out";
  if (done.has(today)) month[today] = "lit";
  return { today, tasks, flame, current, best, secondsLeft: secondsToLocalMidnight(now, tz), month };
}

/** Today's quest + flame for the signed-in user, computed on the server. */
export async function getQuestState(): Promise<Result<QuestState>> {
  try {
    const { sb, uid, tz, now, today } = await ctx();
    return { ok: true, data: await buildState(sb, uid, tz, now, today) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const toggleSchema = z.object({ task: z.enum(["walk", "stretch"]), done: z.boolean() });

/** Self-reported tasks (walk/stretch). The workout task comes only from a completed session. */
export async function setQuestTask(input: { task: "walk" | "stretch"; done: boolean }): Promise<Result<QuestState>> {
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const { sb, uid, tz, now, today } = await ctx();
    const up = await sb.from("quest_days").upsert({ user_id: uid, local_date: today, [parsed.data.task]: parsed.data.done }, { onConflict: "user_id,local_date" });
    if (up.error) return { ok: false, error: up.error.message };
    return { ok: true, data: await buildState(sb, uid, tz, now, today) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
