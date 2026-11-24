"use server";

import { z } from "zod";
import { weekInfo } from "@/lib/plan-engine";
import { supabaseServer } from "@/lib/supabase/server";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };
export type SessionState = { id: string; confirmed: { exerciseId: string; setNo: number }[] };

async function ctx() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("unauthenticated");
  const p = await sb.from("profiles").select("timezone, week_start").maybeSingle();
  const info = weekInfo(new Date(), p.data?.timezone || "Asia/Bangkok", p.data?.week_start === "sun" ? "sun" : "mon");
  return { sb, uid: data.user.id, info };
}

const startSchema = z.object({ dow: z.number().int().min(0).max(6) });

/** Starts (or resumes today's active) session for a plan day. */
export async function startSession(input: { dow: number }): Promise<Result<SessionState>> {
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const { sb, uid, info } = await ctx();
    const existing = await sb
      .from("workout_sessions")
      .select("id")
      .eq("status", "active")
      .eq("dow", parsed.data.dow)
      .eq("local_date", info.today)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (existing.error) return { ok: false, error: existing.error.message };

    let id = existing.data?.id as string | undefined;
    if (!id) {
      // close older sessions that were left open (0 sets → abandoned, with sets → completed)
      const stale = await sb.from("workout_sessions").select("id").eq("status", "active");
      for (const row of stale.data ?? []) {
        const c = await sb.from("session_sets").select("id", { count: "exact", head: true }).eq("session_id", row.id);
        await sb
          .from("workout_sessions")
          .update({ status: (c.count ?? 0) > 0 ? "completed" : "abandoned", ended_at: new Date().toISOString() })
          .eq("id", row.id);
      }
      const ins = await sb
        .from("workout_sessions")
        .insert({ user_id: uid, week_start_date: info.weekStartDate, dow: parsed.data.dow, local_date: info.today })
        .select("id")
        .single();
      if (ins.error) return { ok: false, error: ins.error.message };
      id = ins.data.id as string;
    }
    const sets = await sb.from("session_sets").select("exercise_id, set_no").eq("session_id", id);
    if (sets.error) return { ok: false, error: sets.error.message };
    return { ok: true, data: { id, confirmed: (sets.data ?? []).map((s) => ({ exerciseId: s.exercise_id, setNo: s.set_no })) } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const setSchema = z.object({
  sessionId: z.string().uuid(),
  exerciseId: z.string().regex(/^[a-z0-9-]{2,40}$/),
  setNo: z.number().int().min(1).max(10),
  reps: z.number().int().min(1).max(100).nullable(),
  holdSec: z.number().int().min(1).max(600).nullable(),
});

/** Records one set the user confirmed. Idempotent (same set twice = one row). */
export async function confirmSet(input: z.infer<typeof setSchema>): Promise<Result> {
  const parsed = setSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const { sb, uid } = await ctx();
    const v = parsed.data;
    const r = await sb.from("session_sets").upsert(
      { session_id: v.sessionId, user_id: uid, exercise_id: v.exerciseId, set_no: v.setNo, reps_target: v.reps, hold_sec: v.holdSec },
      { onConflict: "session_id,exercise_id,set_no", ignoreDuplicates: true },
    );
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true, data: null };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const finishSchema = z.object({ sessionId: z.string().uuid(), elapsedS: z.number().int().min(0).max(86400) });

/** Ends a session: "completed" if at least one set was confirmed, otherwise "abandoned". */
export async function finishSession(input: z.infer<typeof finishSchema>): Promise<Result<{ status: "completed" | "abandoned"; sets: number }>> {
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const { sb } = await ctx();
    const count = await sb.from("session_sets").select("id", { count: "exact", head: true }).eq("session_id", parsed.data.sessionId);
    if (count.error) return { ok: false, error: count.error.message };
    const sets = count.count ?? 0;
    const status = sets > 0 ? "completed" : "abandoned";
    const upd = await sb
      .from("workout_sessions")
      .update({ status, elapsed_s: parsed.data.elapsedS, ended_at: new Date().toISOString() })
      .eq("id", parsed.data.sessionId)
      .eq("status", "active");
    if (upd.error) return { ok: false, error: upd.error.message };
    return { ok: true, data: { status, sets } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
