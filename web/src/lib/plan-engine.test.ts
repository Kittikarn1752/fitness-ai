import { describe, expect, it } from "vitest";
import { alternativesFor, generateWeek, weekInfo, type EngineProfile } from "./plan-engine";
import { EXERCISES } from "@/mock/exercises";

const base: EngineProfile = { goal: "build", experience: "some", pushups: "6-15", frequency: 4, equipment: ["bodyweight", "dumbbells", "mat"], limitations: [] };
const ids = (days: ReturnType<typeof generateWeek>) => days.flatMap((d) => d.exercises);

describe("plan engine", () => {
  it("schedules exactly `frequency` training days, 1–7", () => {
    for (let f = 1; f <= 7; f++) expect(generateWeek({ ...base, frequency: f }, EXERCISES, 0).filter((d) => d.kind !== "rest")).toHaveLength(f);
  });
  it("never puts two hard workouts back-to-back for 2–4 sessions a week", () => {
    for (const f of [2, 3, 4]) {
      const w = generateWeek({ ...base, frequency: f }, EXERCISES, 0);
      for (let i = 1; i < 7; i++) {
        const both = w[i].kind === "workout" && w[i - 1].kind === "workout";
        // 4/week allows Fri+Sat (upper + full body B) as the only adjacent pair
        if (both) expect(f === 4 && i === 5).toBe(true);
      }
    }
  });
  it("turns days beyond 4 into light mobility days", () => {
    expect(generateWeek({ ...base, frequency: 6 }, EXERCISES, 0).filter((d) => d.kind === "mobility").length).toBe(2);
  });
  it("only uses exercises from the given catalog and the user's equipment", () => {
    const w = generateWeek({ ...base, equipment: ["bodyweight"] }, EXERCISES, 0);
    for (const id of ids(w)) {
      const e = EXERCISES.find((x) => x.id === id)!;
      expect(e).toBeDefined();
      expect(e.equipment).not.toContain("dumbbells");
    }
  });
  it("applies limitation swaps (knee → no lunges, wrist → no floor push-ups)", () => {
    expect(ids(generateWeek({ ...base, limitations: ["knee"] }, EXERCISES, 0))).not.toContain("reverse-lunge");
    const wrist = ids(generateWeek({ ...base, limitations: ["wrist"] }, EXERCISES, 0));
    expect(wrist).not.toContain("push-up");
    expect(wrist).not.toContain("knee-push-up");
  });
  it("beginners who can't do a push-up yet get wall push-ups", () => {
    const all = ids(generateWeek({ ...base, experience: "new", pushups: "0" }, EXERCISES, 0));
    expect(all).toContain("wall-push-up");
    expect(all).not.toContain("push-up");
  });
  it("marks past / today / upcoming from todayDow", () => {
    const w = generateWeek({ ...base, frequency: 7 }, EXERCISES, 3);
    expect(w[2].status).toBe("past");
    expect(w[3].status).toBe("today");
    expect(w[4].status).toBe("upcoming");
    expect(w.filter((d) => d.isToday).map((d) => d.dow)).toEqual([3]);
  });
  it("flags today even when it is a rest day", () => {
    const w = generateWeek({ ...base, frequency: 3 }, EXERCISES, 1); // Tue is a rest day for 3×/week
    expect(w[1].kind).toBe("rest");
    expect(w[1].isToday).toBe(true);
  });
  it("keeps manual overrides", () => {
    const w = generateWeek(base, EXERCISES, 0, { d0: ["dead-bug"] });
    expect(w[0].exercises).toEqual(["dead-bug"]);
  });
  it("survives a catalog missing some moves", () => {
    const small = EXERCISES.filter((e) => ["glute-bridge", "dead-bug", "wall-push-up"].includes(e.id));
    for (const id of ids(generateWeek(base, small, 0))) expect(small.some((e) => e.id === id)).toBe(true);
  });
  it("suggests alternatives for the same muscle group within the user's equipment", () => {
    const alts = alternativesFor("goblet-squat", { equipment: ["bodyweight"] }, EXERCISES);
    expect(alts.length).toBeGreaterThan(0);
    for (const a of alts) expect(a.equipment).not.toContain("dumbbells");
  });
});

describe("weekInfo (user's local calendar)", () => {
  it("uses the user's timezone, not the server's", () => {
    // 2026-11-23 20:30 UTC = Tue 24 Nov 03:30 in Bangkok, still Mon 23 Nov in New York
    const t = new Date("2026-11-23T20:30:00Z");
    expect(weekInfo(t, "Asia/Bangkok", "mon")).toMatchObject({ today: "2026-11-24", todayDow: 1, weekStartDate: "2026-11-23" });
    expect(weekInfo(t, "America/New_York", "mon")).toMatchObject({ today: "2026-11-23", todayDow: 0, weekStartDate: "2026-11-23" });
  });
  it("respects a Sunday week start", () => {
    const t = new Date("2026-11-25T05:00:00Z"); // Wed in Bangkok
    expect(weekInfo(t, "Asia/Bangkok", "sun")).toMatchObject({ todayDow: 2, weekStartDate: "2026-11-22" });
    const sunday = new Date("2026-11-29T05:00:00Z"); // Sun in Bangkok
    expect(weekInfo(sunday, "Asia/Bangkok", "sun").weekStartDate).toBe("2026-11-29");
    expect(weekInfo(sunday, "Asia/Bangkok", "mon").weekStartDate).toBe("2026-11-23");
  });
  it("handles extreme offsets and a DST change day", () => {
    const t = new Date("2026-11-01T12:00:00Z");
    expect(weekInfo(t, "Pacific/Kiritimati", "mon").today).toBe("2026-11-02"); // UTC+14
    expect(weekInfo(t, "Pacific/Pago_Pago", "mon").today).toBe("2026-11-01"); // UTC-11
    expect(weekInfo(t, "America/New_York", "mon").today).toBe("2026-11-01"); // DST ends that day
  });
});

describe("plan engine · 40-move library (2026-11-24)", () => {
  const level = (id: string) => EXERCISES.find((e) => e.id === id)!.level;
  it("keeps the original moves for people who own dumbbells", () => {
    const w = ids(generateWeek(base, EXERCISES, 0));
    for (const id of ["goblet-squat", "one-arm-row", "romanian-deadlift", "shoulder-press", "reverse-lunge"]) expect(w).toContain(id);
  });
  it("bands only → band moves instead of bodyweight fallbacks", () => {
    const w = ids(generateWeek({ ...base, equipment: ["bands"] }, EXERCISES, 0));
    expect(w).toEqual(expect.arrayContaining(["band-squat", "band-seated-row", "band-shoulder-press"]));
  });
  it("gym machines → leg press and seated row", () => {
    const w = ids(generateWeek({ ...base, equipment: ["machine"] }, EXERCISES, 0));
    expect(w).toEqual(expect.arrayContaining(["leg-press", "seated-row-machine"]));
  });
  it("kettlebell → swing, row and press", () => {
    const w = ids(generateWeek({ ...base, equipment: ["kettlebell"] }, EXERCISES, 0));
    expect(w).toEqual(expect.arrayContaining(["kettlebell-swing", "kettlebell-row", "kettlebell-press"]));
  });
  it("barbell moves (level 3) only for people with some experience", () => {
    const fresh = ids(generateWeek({ ...base, experience: "new", equipment: ["barbell"] }, EXERCISES, 0));
    expect(fresh.every((id) => level(id) <= 2)).toBe(true);
    expect(fresh).toContain("squat-reach");
    const some = ids(generateWeek({ ...base, experience: "some", equipment: ["barbell"] }, EXERCISES, 0));
    expect(some).toContain("barbell-squat");
  });
  it("a lower-back limitation skips swings, barbell hinges and rows", () => {
    const w = ids(generateWeek({ ...base, equipment: ["kettlebell", "barbell"], limitations: ["lowerback"] }, EXERCISES, 0));
    for (const id of ["kettlebell-swing", "barbell-rdl", "barbell-row", "romanian-deadlift"]) expect(w).not.toContain(id);
  });
  it("every chosen move exists and fits the equipment for each single-equipment profile", () => {
    for (const eq of ["bodyweight", "dumbbells", "bands", "kettlebell", "barbell", "machine", "pullupbar"]) {
      const have = new Set([eq, "bodyweight", "mat"]);
      for (const id of ids(generateWeek({ ...base, equipment: [eq] }, EXERCISES, 0))) {
        const e = EXERCISES.find((x) => x.id === id)!;
        expect(e.equipment.every((x) => have.has(x) || x === "bench")).toBe(true);
      }
    }
  });
});
