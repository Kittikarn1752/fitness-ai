import type { EquipmentId } from "@/components/art";
import type { Exercise, Muscle, MuscleGroup } from "@/mock/exercises";

/** Database row shape of public.exercises (Docs/ARCHITECTURE.md §4). */
export type ExerciseRow = {
  id: string;
  flow_id: string;
  name_th: string;
  name_en: string;
  groups: string[];
  primary_muscles: string[];
  secondary_muscles: string[];
  equipment: string[];
  level: number;
  sets: number;
  reps: number | null;
  hold_sec: number | null;
  per_side: boolean;
  rest_sec: number;
  content: Pick<Exercise, "cue" | "steps" | "mistakes" | "safety" | "easier" | "harder">;
  source: string | null;
  review_status: "pending" | "approved";
};

export function rowToExercise(r: ExerciseRow): Exercise {
  return {
    id: r.id,
    flow: r.flow_id,
    name: { th: r.name_th, en: r.name_en },
    group: r.groups as MuscleGroup[],
    primary: r.primary_muscles as Muscle[],
    secondary: r.secondary_muscles as Muscle[],
    equipment: r.equipment as EquipmentId[],
    level: Math.min(3, Math.max(1, r.level)) as 1 | 2 | 3,
    sets: r.sets,
    reps: r.reps,
    holdSec: r.hold_sec ?? undefined,
    perSide: r.per_side,
    restSec: r.rest_sec,
    ...r.content,
    source: r.source,
    reviewStatus: r.review_status,
  };
}

