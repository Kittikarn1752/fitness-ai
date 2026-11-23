"use server";

import { rowToExercise, type ExerciseRow } from "@/lib/catalog-map";
import { supabaseServer } from "@/lib/supabase/server";
import type { Exercise } from "@/mock/exercises";

/** The exercise catalog for signed-in users (RLS: read-only, authenticated only). */
export async function listExercises(): Promise<{ ok: true; data: Exercise[] } | { ok: false; error: string }> {
  const sb = await supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return { ok: false, error: "unauthenticated" };
  const { data, error } = await sb.from("exercises").select("*").order("sort_order");
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: (data as ExerciseRow[]).map(rowToExercise) };
}
