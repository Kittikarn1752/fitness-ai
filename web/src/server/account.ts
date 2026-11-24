"use server";

import { supabaseServer } from "@/lib/supabase/server";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

/** Every table that holds the user's data (all owner-only under RLS). */
const TABLES = [
  "profiles",
  "body_metrics",
  "limitations",
  "training_prefs",
  "plans",
  "plan_days",
  "workout_sessions",
  "session_sets",
  "quest_days",
  "rep_battles",
  "ai_usage",
] as const;

/** Full export of the signed-in user's own rows. RLS guarantees nobody else's data is included. */
export async function exportMyData(): Promise<Result<Record<string, unknown>>> {
  try {
    const sb = await supabaseServer();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) return { ok: false, error: "unauthenticated" };
    const out: Record<string, unknown> = {
      exported_at: new Date().toISOString(),
      account: { id: auth.user.id, email: auth.user.email ?? null, created_at: auth.user.created_at, provider: auth.user.app_metadata?.provider ?? null },
      note: "Coach chat history is not stored on the server (it stays in your browser tab only).",
    };
    for (const table of TABLES) {
      const r = await sb.from(table).select("*");
      if (r.error) return { ok: false, error: `${table}: ${r.error.message}` };
      out[table] = r.data;
    }
    return { ok: true, data: out };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Permanently deletes the caller's account and all their data (DB function, cascades). */
export async function deleteMyAccount(confirm: string): Promise<Result> {
  if (confirm !== "DELETE") return { ok: false, error: "confirm" };
  try {
    const sb = await supabaseServer();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) return { ok: false, error: "unauthenticated" };
    const r = await sb.rpc("delete_my_account", { p_confirm: confirm });
    if (r.error) return { ok: false, error: "failed" };
    await sb.auth.signOut({ scope: "local" }).catch(() => undefined); // clear this browser's session cookies
    return { ok: true, data: null };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
