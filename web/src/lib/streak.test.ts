import { describe, expect, it } from "vitest";
import { addDays, computeStreak, isQuestComplete, localDate, secondsToLocalMidnight } from "./streak";

describe("flame & streak rules", () => {
  const today = "2026-11-24";
  it("lit when today's quest is complete; streak counts back through consecutive days", () => {
    expect(computeStreak(["2026-11-22", "2026-11-23", "2026-11-24"], today)).toEqual({ flame: "lit", current: 3, best: 3 });
  });
  it("ember (at risk) when only yesterday is complete — streak survives until local midnight", () => {
    expect(computeStreak(["2026-11-22", "2026-11-23"], today)).toMatchObject({ flame: "ember", current: 2 });
  });
  it("out when yesterday was missed — streak resets to 0, best is kept", () => {
    expect(computeStreak(["2026-11-20", "2026-11-21", "2026-11-22"], today)).toEqual({ flame: "out", current: 0, best: 3 });
  });
  it("a gap breaks the run", () => {
    expect(computeStreak(["2026-11-20", "2026-11-22", "2026-11-23", "2026-11-24"], today)).toMatchObject({ current: 3, best: 3 });
  });
  it("new user: out, 0, 0", () => expect(computeStreak([], today)).toEqual({ flame: "out", current: 0, best: 0 }));
  it("duplicates do not double-count (idempotent completion)", () => {
    expect(computeStreak(["2026-11-24", "2026-11-24", "2026-11-23"], today).current).toBe(2);
  });
  it("crosses month and year boundaries", () => {
    expect(computeStreak(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01").current).toBe(3);
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29"); // leap year
  });
  it("all three tasks are required", () => {
    expect(isQuestComplete({ workout: true, walk: true, stretch: false })).toBe(false);
    expect(isQuestComplete({ workout: true, walk: true, stretch: true })).toBe(true);
  });
});

describe("local day & cutoff", () => {
  it("23:59:59 and 00:00:00 Bangkok fall on different local days", () => {
    expect(localDate(new Date("2026-11-24T16:59:59Z"), "Asia/Bangkok")).toBe("2026-11-24");
    expect(localDate(new Date("2026-11-24T17:00:00Z"), "Asia/Bangkok")).toBe("2026-11-25");
  });
  it("one instant can be different days for different users", () => {
    const t = new Date("2026-11-24T20:00:00Z");
    expect(localDate(t, "Asia/Bangkok")).toBe("2026-11-25");
    expect(localDate(t, "America/Los_Angeles")).toBe("2026-11-24");
    expect(localDate(t, "Pacific/Kiritimati")).toBe("2026-11-25"); // UTC+14
    expect(localDate(t, "Pacific/Pago_Pago")).toBe("2026-11-24"); // UTC-11
  });
  it("seconds to midnight in Bangkok", () => {
    expect(secondsToLocalMidnight(new Date("2026-11-24T16:30:00Z"), "Asia/Bangkok")).toBe(30 * 60);
  });
  it("DST days are 23h / 25h long (New York)", () => {
    // 2026-03-08 spring forward: local midnight→midnight is 23 h
    expect(secondsToLocalMidnight(new Date("2026-03-08T05:00:00Z"), "America/New_York")).toBe(23 * 3600);
    // 2026-11-01 fall back: 25 h
    expect(secondsToLocalMidnight(new Date("2026-11-01T04:00:00Z"), "America/New_York")).toBe(25 * 3600);
  });
});
