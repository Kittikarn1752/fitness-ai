/** Rep Battle rules shared by the UI, server actions and tests (DB enforces the same limits). */
import { z } from "zod";

export const BATTLE_MOVES = ["goblet-squat", "push-up", "biceps-curl", "glute-bridge"] as const;
export type BattleMove = (typeof BATTLE_MOVES)[number];
export const BATTLE_DURATIONS = [30, 60, 90] as const;
export type BattleDuration = (typeof BATTLE_DURATIONS)[number];

/** More than 2 reps per second is not plausible for these moves (matches the DB check). */
export const maxReps = (duration: number) => duration * 2;

export const battleSchema = z
  .object({
    exercise: z.enum(BATTLE_MOVES),
    duration: z.union([z.literal(30), z.literal(60), z.literal(90)]),
    reps: z.number().int().min(1),
  })
  .refine((v) => v.reps <= maxReps(v.duration), { message: "implausible", path: ["reps"] });
export type BattleInput = z.infer<typeof battleSchema>;

export const boardKey = (exercise: string, duration: number) => `${exercise}:${duration}`;

/** Own personal bests keyed by `${exercise}:${duration}`. */
export function bestsFrom(rows: { exercise_id: string; duration_s: number; reps: number }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const k = boardKey(r.exercise_id, r.duration_s);
    out[k] = Math.max(out[k] ?? 0, r.reps);
  }
  return out;
}
