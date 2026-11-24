"use server";

import { z } from "zod";
import { BATTLE_MOVES, battleSchema, bestsFrom, boardKey } from "@/lib/battle";
import { weekInfo } from "@/lib/plan-engine";
import { localDate } from "@/lib/streak";
import { supabaseServer } from "@/lib/supabase/server";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };
export type BoardRow = { rank: number; name: string; score: number; me: boolean };

async function ctx() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("unauthenticated");
  const p = await sb.from("profiles").select("timezone, week_start, show_on_leaderboard").maybeSingle();
  return {
    sb,
    tz: p.data?.timezone || "Asia/Bangkok",
    weekStart: (p.data?.week_start === "sun" ? "sun" : "mon") as "mon" | "sun",
    optedIn: !!p.data?.show_on_leaderboard,
  };
}

/** Own personal bests, keyed by `${exercise}:${duration}`. */
export async function getMyBattleBests(): Promise<Result<Record<string, number>>> {
  try {
    const { sb } = await ctx();
    const r = await sb.from("rep_battles").select("exercise_id, duration_s, reps").in("exercise_id", [...BATTLE_MOVES]);
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true, data: bestsFrom(r.data) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Saves a self-reported score. Returns the previous best so the UI can celebrate a new record. */
export async function saveBattle(input: { exercise: string; duration: number; reps: number }): Promise<Result<{ previousBest: number }>> {
  const parsed = battleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const v = parsed.data;
  try {
    const { sb, tz } = await ctx();
    const prev = await sb.from("rep_battles").select("reps").eq("exercise_id", v.exercise).eq("duration_s", v.duration).order("reps", { ascending: false }).limit(1).maybeSingle();
    const ins = await sb.from("rep_battles").insert({ exercise_id: v.exercise, duration_s: v.duration, reps: v.reps, local_date: localDate(new Date(), tz) });
    if (ins.error) return { ok: false, error: ins.error.hint === "rate_limited" ? "too_soon" : "failed" };
    return { ok: true, data: { previousBest: prev.data?.reps ?? 0 } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const boardSchema = z.discriminatedUnion("board", [
  z.object({ board: z.literal("battle"), exercise: z.enum(BATTLE_MOVES), duration: z.union([z.literal(30), z.literal(60), z.literal(90)]), period: z.enum(["week", "all"]) }),
  z.object({ board: z.literal("streak") }),
]);

/** Opt-in leaderboard: display names + scores only (SECURITY DEFINER functions in the DB). */
export async function getLeaderboard(
  input: z.input<typeof boardSchema>,
): Promise<Result<{ rows: BoardRow[]; optedIn: boolean; key: string }>> {
  const parsed = boardSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const q = parsed.data;
  try {
    const { sb, tz, weekStart, optedIn } = await ctx();
    if (q.board === "streak") {
      const r = await sb.rpc("streak_leaderboard");
      if (r.error) return { ok: false, error: r.error.message };
      const rows = (r.data as { rank: number; display_name: string; streak: number; is_me: boolean }[]).map((x) => ({ rank: Number(x.rank), name: x.display_name, score: x.streak, me: x.is_me }));
      return { ok: true, data: { rows, optedIn, key: "streak" } };
    }
    const since = q.period === "week" ? weekInfo(new Date(), tz, weekStart).weekStartDate : null;
    const r = await sb.rpc("battle_leaderboard", { p_exercise: q.exercise, p_duration: q.duration, p_since: since });
    if (r.error) return { ok: false, error: r.error.message };
    const rows = (r.data as { rank: number; display_name: string; best: number; is_me: boolean }[]).map((x) => ({ rank: Number(x.rank), name: x.display_name, score: x.best, me: x.is_me }));
    return { ok: true, data: { rows, optedIn, key: `${boardKey(q.exercise, q.duration)}:${q.period}` } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
