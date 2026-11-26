import { describe, expect, it } from "vitest";
import { EXERCISES } from "./exercises";
import { EXERCISE_VIDEOS, VIDEO_CHECKED } from "./exercise-videos";

describe("exercise tutorial videos", () => {
  const ids = new Set(EXERCISES.map((e) => e.id));

  it("only maps exercises that exist in the catalog", () => {
    expect(Object.keys(EXERCISE_VIDEOS).filter((k) => !ids.has(k))).toEqual([]);
  });

  it("uses well-formed YouTube ids and names a channel and title", () => {
    for (const [id, v] of Object.entries(EXERCISE_VIDEOS)) {
      expect(v.youtubeId, id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(v.title.length, id).toBeGreaterThan(5);
      expect(v.channel.length, id).toBeGreaterThan(2);
    }
  });

  it("labels close variants in both languages", () => {
    for (const [id, v] of Object.entries(EXERCISE_VIDEOS)) {
      if (v.variant) expect(v.variant.th && v.variant.en, id).toBeTruthy();
    }
  });

  it("records the verification date", () => {
    expect(VIDEO_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
