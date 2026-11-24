import { describe, expect, it } from "vitest";
import { battleSchema, bestsFrom, maxReps } from "./battle";

describe("rep battle rules", () => {
  it("accepts a normal score", () => {
    expect(battleSchema.safeParse({ exercise: "push-up", duration: 60, reps: 35 }).success).toBe(true);
  });
  it("rejects implausible, zero, fractional and unknown inputs", () => {
    expect(battleSchema.safeParse({ exercise: "push-up", duration: 30, reps: maxReps(30) + 1 }).success).toBe(false);
    expect(battleSchema.safeParse({ exercise: "push-up", duration: 30, reps: 0 }).success).toBe(false);
    expect(battleSchema.safeParse({ exercise: "push-up", duration: 30, reps: 10.5 }).success).toBe(false);
    expect(battleSchema.safeParse({ exercise: "deadlift", duration: 30, reps: 10 }).success).toBe(false);
    expect(battleSchema.safeParse({ exercise: "push-up", duration: 45, reps: 10 }).success).toBe(false);
  });
  it("cap is exactly 2 reps per second (same as the DB check)", () => {
    expect(battleSchema.safeParse({ exercise: "glute-bridge", duration: 90, reps: 180 }).success).toBe(true);
  });
  it("keeps the best per move and duration", () => {
    const b = bestsFrom([
      { exercise_id: "push-up", duration_s: 60, reps: 20 },
      { exercise_id: "push-up", duration_s: 60, reps: 27 },
      { exercise_id: "push-up", duration_s: 30, reps: 15 },
    ]);
    expect(b).toEqual({ "push-up:60": 27, "push-up:30": 15 });
  });
});
