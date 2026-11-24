"use server";

import { z } from "zod";
import { rowToExercise, type ExerciseRow } from "@/lib/catalog-map";
import { ENGINE_VERSION, generateWeek, weekInfo, type EngineProfile, type PlanDay } from "@/lib/plan-engine";
import { supabaseServer } from "@/lib/supabase/server";
import type { MuscleGroup } from "@/mock/exercises";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };
export type MyPlan = { days: PlanDay[]; weekStartDate: string; todayDow: number };

type DayRow = {
  dow: number;
  kind: PlanDay["kind"];
  title_th: string;
  title_en: string;
  focus: string[];
  minutes: number;
  exercise_ids: string[];
  edited: boolean;
};

async function requireUser() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("unauthenticated");
  return { sb, uid: data.user.id };
}

type SB = Awaited<ReturnType<typeof supabaseServer>>;

async function loadInputs(sb: SB) {
  const [p, t, l, c] = await Promise.all([
    sb.from("profiles").select("goal, experience, pushup_baseline, frequency, week_start, timezone, onboarded_at").maybeSingle(),
    sb.from("training_prefs").select("equipment").maybeSingle(),
    sb.from("limitations").select("codes").maybeSingle(),
    sb.from("exercises").select("*").order("sort_order"),
  ]);
  if (p.error || !p.data?.onboarded_at) throw new Error("not-onboarded");
  if (c.error) throw new Error(c.error.message);
  const engine: EngineProfile = {
    goal: p.data.goal ?? "maintain",
    experience: p.data.experience ?? "new",
    pushups: p.data.pushup_baseline ?? "unsure",
    frequency: p.data.frequency ?? 3,
    equipment: t.data?.equipment ?? ["bodyweight"],
    limitations: l.data?.codes ?? [],
  };
  const catalog = (c.data as ExerciseRow[]).map(rowToExercise);
  const info = weekInfo(new Date(), p.data.timezone || "Asia/Bangkok", p.data.week_start === "sun" ? "sun" : "mon");
  const hash = JSON.stringify([ENGINE_VERSION, engine.goal, engine.experience, engine.pushups, engine.frequency, [...engine.equipment].sort(), [...engine.limitations].sort()]);
  return { engine, catalog, info, hash };
}

function toDays(rows: DayRow[], todayDow: number): PlanDay[] {
  return [...rows]
    .sort((a, b) => a.dow - b.dow)
    .map((r) => ({
      id: `d${r.dow}`,
      dow: r.dow,
      kind: r.kind,
      title: { th: r.title_th, en: r.title_en },
      focus: r.focus as MuscleGroup[],
      minutes: r.minutes,
      exercises: r.exercise_ids,
      edited: r.edited,
      isToday: r.dow === todayDow,
      status: r.kind === "rest" ? "rest" : r.dow < todayDow ? "past" : r.dow === todayDow ? "today" : "upcoming",
    }));
}

/** Days with a completed workout this week (from workout_sessions) are shown as "done". */
async function withDone(sb: SB, weekStartDate: string, days: PlanDay[]): Promise<PlanDay[]> {
  const res = await sb.from("workout_sessions").select("dow").eq("week_start_date", weekStartDate).eq("status", "completed");
  if (res.error || !res.data?.length) return days;
  const done = new Set(res.data.map((r) => r.dow as number));
  return days.map((d) => (d.kind !== "rest" && done.has(d.dow) ? { ...d, status: "done" } : d));
}

async function createPlan(sb: SB, uid: string, weekStartDate: string, days: PlanDay[], hash: string) {
  const plan = await sb
    .from("plans")
    .insert({ user_id: uid, week_start_date: weekStartDate, engine_version: ENGINE_VERSION, inputs_hash: hash })
    .select("id")
    .single();
  if (plan.error) throw new Error(plan.error.message);
  const rows = days.map((d) => ({
    plan_id: plan.data.id,
    user_id: uid,
    dow: d.dow,
    kind: d.kind,
    title_th: d.title.th,
    title_en: d.title.en,
    focus: d.focus,
    minutes: d.minutes,
    exercise_ids: d.exercises,
  }));
  const ins = await sb.from("plan_days").insert(rows);
  if (ins.error) throw new Error(ins.error.message);
}

/**
 * This week's plan for the signed-in user (their timezone + week start).
 * Created on first request; an unedited plan is rebuilt when the engine inputs change.
 */
export async function getMyPlan(): Promise<Result<MyPlan>> {
  try {
    const { sb, uid } = await requireUser();
    const { engine, catalog, info, hash } = await loadInputs(sb);

    const existing = await sb.from("plans").select("id, inputs_hash").eq("week_start_date", info.weekStartDate).maybeSingle();
    if (existing.error) return { ok: false, error: existing.error.message };

    if (existing.data) {
      const days = await sb.from("plan_days").select("*").eq("plan_id", existing.data.id);
      if (days.error) return { ok: false, error: days.error.message };
      const rows = days.data as DayRow[];
      const anyEdited = rows.some((r) => r.edited);
      if (existing.data.inputs_hash === hash || anyEdited) {
        const days = await withDone(sb, info.weekStartDate, toDays(rows, info.todayDow));
        return { ok: true, data: { days, weekStartDate: info.weekStartDate, todayDow: info.todayDow } };
      }
      // inputs changed and nothing was edited by hand → rebuild silently
      const del = await sb.from("plans").delete().eq("id", existing.data.id);
      if (del.error) return { ok: false, error: del.error.message };
    }

    const days = generateWeek(engine, catalog, info.todayDow);
    await createPlan(sb, uid, info.weekStartDate, days, hash);
    return { ok: true, data: { days: await withDone(sb, info.weekStartDate, days), weekStartDate: info.weekStartDate, todayDow: info.todayDow } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const saveDaySchema = z.object({
  dow: z.number().int().min(0).max(6),
  exerciseIds: z.array(z.string().regex(/^[a-z0-9-]{2,40}$/)).min(1).max(10),
});

/** Manual edit of one day (reorder / swap / add). Every id must exist in the catalog. */
export async function saveDay(input: { dow: number; exerciseIds: string[] }): Promise<Result<MyPlan>> {
  const parsed = saveDaySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const { sb } = await requireUser();
    const { catalog, info } = await loadInputs(sb);
    const known = new Set(catalog.map((e) => e.id));
    if (!parsed.data.exerciseIds.every((id) => known.has(id))) return { ok: false, error: "unknown-exercise" };
    const ids = Array.from(new Set(parsed.data.exerciseIds));

    const plan = await sb.from("plans").select("id").eq("week_start_date", info.weekStartDate).maybeSingle();
    if (plan.error || !plan.data) return { ok: false, error: "no-plan" };
    const upd = await sb
      .from("plan_days")
      .update({ exercise_ids: ids, edited: true, minutes: 8 + ids.length * 5 })
      .eq("plan_id", plan.data.id)
      .eq("dow", parsed.data.dow)
      .neq("kind", "rest");
    if (upd.error) return { ok: false, error: upd.error.message };
    return getMyPlan();
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Throws away this week's plan (including manual edits) and builds a fresh one. */
export async function regeneratePlan(): Promise<Result<MyPlan>> {
  try {
    const { sb } = await requireUser();
    const { info } = await loadInputs(sb);
    const del = await sb.from("plans").delete().eq("week_start_date", info.weekStartDate);
    if (del.error) return { ok: false, error: del.error.message };
    return getMyPlan();
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
