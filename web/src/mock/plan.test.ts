import { describe, expect, it } from "vitest";
import type { Profile } from "@/lib/prefs";
import { byId } from "./exercises";
import { buildPlan } from "./plan";

const base: Profile = {
  name: "Test", displayName: "Test", goal: "build", age: 28, gender: null, heightCm: null, weightKg: null, experience: "new",
  pushups: "1-5", limitations: [], limitationsNote: "", frequency: 4, weekStart: "mon",
  muscles: ["legs"], equipment: ["bodyweight", "dumbbells", "mat"],
};

describe("mock plan engine (prototype rules, to be ported server-side in S4)", () => {
  it("schedules exactly `frequency` training days", () => {
    for (let f = 1; f <= 7; f++) {
      const days = buildPlan({ ...base, frequency: f });
      expect(days.filter((d) => d.kind !== "rest")).toHaveLength(f);
    }
  });
  it("only uses exercises that exist in the Flow-only library", () => {
    for (const d of buildPlan({ ...base, frequency: 7 })) for (const id of d.exercises) expect(byId(id), id).toBeDefined();
  });
  it("bodyweight-only users never get dumbbell moves", () => {
    const days = buildPlan({ ...base, equipment: ["bodyweight"], frequency: 4 });
    for (const d of days) for (const id of d.exercises) expect(byId(id)!.equipment).not.toContain("dumbbells");
  });
  it("knee limitation removes reverse lunges", () => {
    const days = buildPlan({ ...base, limitations: ["knee"], frequency: 4 });
    expect(days.flatMap((d) => d.exercises)).not.toContain("reverse-lunge");
  });
  it("can't-do-a-push-up-yet baseline gets wall push-ups instead", () => {
    const days = buildPlan({ ...base, pushups: "0", frequency: 4 });
    const all = days.flatMap((d) => d.exercises);
    expect(all).not.toContain("push-up");
    expect(all).not.toContain("knee-push-up");
  });
});
