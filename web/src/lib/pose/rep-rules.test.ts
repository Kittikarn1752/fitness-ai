import { describe, expect, it } from "vitest";
import { angle, createCounter, createHoldTimer, features, type Features, type Lm, type Side } from "./rep-rules";

const side = (o: Partial<Side> = {}): Side => ({ vis: 0.9, armVis: 0.9, elbow: 170, knee: 175, hip: 175, line: 175, ...o });
const frame = (t: number, o: { left?: Partial<Side>; right?: Partial<Side>; tilt?: number } = {}): Features => ({
  t,
  left: side(o.left),
  right: side({ vis: 0.3, armVis: 0.3, ...o.right }),
  tilt: o.tilt ?? 10,
});
/** angle trace → frames at 15 fps */
const run = (kind: Parameters<typeof createCounter>[0], trace: number[], make: (a: number, t: number) => Features) => {
  const c = createCounter(kind);
  let s = c.step(null);
  trace.forEach((a, i) => (s = c.step(make(a, i / 15))));
  return { ...s, ...c.stats() };
};
/** smooth reps between hi and lo, `n` reps, `per` frames per rep */
const reps = (n: number, hi: number, lo: number, per = 24) =>
  Array.from({ length: n * per + 6 }, (_, i) => (i < 6 ? hi : lo + ((hi - lo) * (1 + Math.cos(((i - 6) / per) * 2 * Math.PI))) / 2));

describe("angle()", () => {
  const p = (x: number, y: number, z = 0): Lm => ({ x, y, z });
  it("right angle and straight line", () => {
    expect(angle(p(1, 0), p(0, 0), p(0, 1))).toBeCloseTo(90);
    expect(angle(p(-1, 0), p(0, 0), p(1, 0))).toBeCloseTo(180);
  });
  it("degenerate input is NaN, not a crash", () => expect(angle(p(0, 0), p(0, 0), p(1, 0))).toBeNaN());
});

describe("features()", () => {
  it("measures tilt: upright ≈ 0°, lying ≈ 90°", () => {
    const blank = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }));
    const up = blank.map((l, i) => (i === 11 || i === 12 ? { ...l, y: 0.3 } : i === 23 || i === 24 ? { ...l, y: 0.6 } : l));
    const flat = blank.map((l, i) => (i === 11 || i === 12 ? { ...l, x: 0.3 } : i === 23 || i === 24 ? { ...l, x: 0.6 } : l));
    expect(features(0, blank, up).tilt).toBeCloseTo(0);
    expect(features(0, blank, flat).tilt).toBeCloseTo(90);
  });
});

describe("rep counters", () => {
  it("counts 5 clean push-ups (body horizontal)", () => {
    const r = run("pushup", reps(5, 165, 80), (a, t) => frame(t, { left: { elbow: a }, tilt: 80 }));
    expect(r.reps).toBe(5);
  });
  it("does not count elbow bends while standing (posture gate)", () => {
    const r = run("pushup", reps(5, 165, 80), (a, t) => frame(t, { left: { elbow: a }, tilt: 5 }));
    expect(r.reps).toBe(0);
  });
  it("counts fast squats that bounce straight out of the top (owner phone test, 2026-11-25)", () => {
    // triangle wave 90° ↔ 150° at 15 fps: only ONE frame per rep is at/above the 145° 'up' threshold
    const tri = Array.from({ length: 6 * 10 + 1 }, (_, i) => { const p = (i % 10) / 10; return 150 - 60 * (p < 0.5 ? p * 2 : 2 - p * 2); });
    const c = createCounter("squat");
    let s = c.step(null);
    tri.forEach((a, i) => (s = c.step(frame(i / 15, { left: { knee: a } }))));
    expect(s.reps).toBe(6);
  });
  it("counts squats and ignores shallow bobs", () => {
    expect(run("squat", reps(4, 175, 95), (a, t) => frame(t, { left: { knee: a } })).reps).toBe(4);
    expect(run("squat", reps(4, 175, 140), (a, t) => frame(t, { left: { knee: a } })).reps).toBe(0);
  });
  it("counts a two-arm curl once (both elbows together), not twice", () => {
    const tr = reps(3, 160, 40);
    const c = createCounter("curl");
    let s = c.step(null);
    tr.forEach((a, i) => (s = c.step(frame(i / 15, { left: { elbow: a, armVis: 0.9 }, right: { elbow: a + 3, armVis: 0.9 } }))));
    expect(s.reps).toBe(3);
  });
  it("counts curls per arm (alternating)", () => {
    const tr = reps(3, 160, 40);
    const c = createCounter("curl");
    let s = c.step(null);
    tr.forEach((a, i) => (s = c.step(frame(i / 15, { left: { elbow: a, armVis: 0.9 }, right: { elbow: tr[(i + 12) % tr.length], armVis: 0.9 } }))));
    expect(s.perSide.left).toBe(3);
    expect(s.perSide.right).toBeGreaterThanOrEqual(2);
    expect(s.reps).toBe(s.perSide.left + s.perSide.right); // 0.8 s apart → not merged
  });
  it("never counts on unclear frames ('view unclear')", () => {
    const r = run("pushup", reps(5, 165, 80), (a, t) => frame(t, { left: { elbow: a, armVis: 0.2 }, tilt: 80 }));
    expect(r.reps).toBe(0);
    expect(r.unclearFrames).toBe(r.frames);
  });
  it("does not count a rep that started before the person was seen ready (extended)", () => {
    // starts at the bottom, rises once, then stays up
    const tr = [...Array(10).fill(80), ...Array.from({ length: 10 }, (_, i) => 80 + i * 9), ...Array(20).fill(170)];
    expect(run("pushup", tr, (a, t) => frame(t, { left: { elbow: a }, tilt: 80 })).reps).toBe(0);
  });
  it("treats an implausible jump (scene cut / glitch) as unclear, not a rep", () => {
    // ready → slow descent → instant 'jump' back to straight
    const tr = [...Array(10).fill(170), ...Array.from({ length: 12 }, (_, i) => 170 - i * 8), ...Array(10).fill(170)];
    const r = run("pushup", tr, (a, t) => frame(t, { left: { elbow: a }, tilt: 80 }));
    expect(r.reps).toBe(0);
    expect(r.unclearFrames).toBeGreaterThan(1);
  });
  it("ignores single-frame jitter across the thresholds", () => {
    const tr = Array.from({ length: 60 }, (_, i) => (i % 7 === 3 ? 70 : 165));
    expect(run("pushup", tr, (a, t) => frame(t, { left: { elbow: a }, tilt: 80 })).reps).toBe(0);
  });
});

describe("plank hold timer", () => {
  it("accumulates time only while straight, horizontal and visible", () => {
    const h = createHoldTimer();
    let s = h.step(null);
    for (let i = 0; i <= 150; i++) s = h.step(frame(i / 15, { tilt: 80, left: { line: i > 75 && i < 90 ? 120 : 172 } }));
    // 10 s of frames, ~1 s of it with a sagging line
    expect(s.heldSec).toBeGreaterThan(8);
    expect(s.heldSec).toBeLessThan(9.2);
  });
  it("does not count standing", () => {
    const h = createHoldTimer();
    let s = h.step(null);
    for (let i = 0; i <= 60; i++) s = h.step(frame(i / 15, { tilt: 5 }));
    expect(s.heldSec).toBe(0);
  });
});
