import { describe, expect, it } from "vitest";
import { rowToExercise, type ExerciseRow } from "./catalog-map";
import { EXERCISES } from "@/mock/exercises";

/** Mirrors the seed generator: a DB row built from the bundled content must map back losslessly. */
function toRow(i: number): ExerciseRow {
  const e = EXERCISES[i];
  return {
    id: e.id,
    flow_id: e.flow,
    name_th: e.name.th,
    name_en: e.name.en,
    groups: e.group,
    primary_muscles: e.primary,
    secondary_muscles: e.secondary,
    equipment: e.equipment,
    level: e.level,
    sets: e.sets,
    reps: e.reps,
    hold_sec: e.holdSec ?? null,
    per_side: !!e.perSide,
    rest_sec: e.restSec,
    content: { cue: e.cue, steps: e.steps, mistakes: e.mistakes, safety: e.safety, easier: e.easier, harder: e.harder },
    source: null,
    review_status: "pending",
  };
}

describe("catalog row mapping", () => {
  it("round-trips every bundled exercise", () => {
    EXERCISES.forEach((e, i) => {
      const m = rowToExercise(toRow(i));
      expect(m.id).toBe(e.id);
      expect(m.flow).toBe(e.flow);
      expect(m.name).toEqual(e.name);
      expect(m.primary).toEqual(e.primary);
      expect(m.steps).toEqual(e.steps);
      expect(m.reviewStatus).toBe("pending");
    });
  });
  it("every catalog exercise has Flow frames (owner rule: Flow-only library)", () => {
    for (const e of EXERCISES) expect(e.flow).toMatch(/^\d{4}$/);
  });
  it("clamps an out-of-range level from the database", () => {
    expect(rowToExercise({ ...toRow(0), level: 9 }).level).toBe(3);
  });
});
