/**
 * Camera rep counting rules (R-01, final phase). Pure and dependency-free so the same file runs in
 * the app, in unit tests and in the research bench (research/pose-bench, served with Node's type stripping
 * — keep this file to erasable TypeScript: no enums, namespaces or parameter properties, no imports).
 *
 * Input: MediaPipe Pose Landmarker output for one person — 33 world landmarks (metres) for angles and
 * the matching image landmarks for `visibility`. Uncertain frames never advance a count ("view unclear").
 */

export type Lm = { x: number; y: number; z: number; visibility?: number };
export type Kind = "pushup" | "squat" | "curl";

const I = { ls: 11, rs: 12, le: 13, re: 14, lw: 15, rw: 16, lh: 23, rh: 24, lk: 25, rk: 26, la: 27, ra: 28 } as const;

/** Angle ABC in degrees (0–180). */
export function angle(a: Lm, b: Lm, c: Lm): number {
  const v1 = [a.x - b.x, a.y - b.y, a.z - b.z];
  const v2 = [c.x - b.x, c.y - b.y, c.z - b.z];
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const n = Math.hypot(v1[0], v1[1], v1[2]) * Math.hypot(v2[0], v2[1], v2[2]);
  if (!n) return NaN;
  return (Math.acos(Math.max(-1, Math.min(1, dot / n))) * 180) / Math.PI;
}

export type Side = {
  vis: number; // min visibility of the joints used below
  elbow: number; // shoulder-elbow-wrist
  knee: number; // hip-knee-ankle
  hip: number; // shoulder-hip-knee
  line: number; // shoulder-hip-ankle (straight body ≈ 180)
  armVis: number; // min visibility of shoulder, elbow, wrist
};
export type Features = { t: number; left: Side; right: Side; tilt: number };

function side(world: Lm[], img: Lm[], s: "l" | "r"): Side {
  const g = (k: string) => world[(I as Record<string, number>)[s + k]];
  const v = (k: string) => img[(I as Record<string, number>)[s + k]]?.visibility ?? 0;
  return {
    vis: Math.min(v("s"), v("e"), v("w"), v("h"), v("k"), v("a")),
    armVis: Math.min(v("s"), v("e"), v("w")),
    elbow: angle(g("s"), g("e"), g("w")),
    knee: angle(g("h"), g("k"), g("a")),
    hip: angle(g("s"), g("h"), g("k")),
    line: angle(g("s"), g("h"), g("a")),
  };
}

/**
 * Per-frame features. `tilt` = angle between the shoulder→hip line and vertical in the IMAGE
 * (0 = upright, 90 = horizontal), corrected for the frame aspect ratio.
 */
export function features(t: number, world: Lm[], img: Lm[], aspect = 1): Features {
  const sh = { x: ((img[I.ls].x + img[I.rs].x) / 2) * aspect, y: (img[I.ls].y + img[I.rs].y) / 2 };
  const hp = { x: ((img[I.lh].x + img[I.rh].x) / 2) * aspect, y: (img[I.lh].y + img[I.rh].y) / 2 };
  const tilt = (Math.atan2(Math.abs(hp.x - sh.x), Math.abs(hp.y - sh.y)) * 180) / Math.PI;
  return { t, left: side(world, img, "l"), right: side(world, img, "r"), tilt };
}

export type Rule = {
  /** joint angle to watch */
  signal: (s: Side) => number;
  /** visibility needed for this rule */
  vis: (s: Side) => number;
  /** angle at/below which the "contracted" phase is reached */
  low: number;
  /** angle at/above which the "extended" phase is reached */
  high: number;
  /** extra posture gate (e.g. body horizontal for push-ups) */
  gate?: (f: Features, s: Side) => boolean;
  /** count each side separately (alternating curls) */
  perSide?: boolean;
};

export const RULES: Record<Kind, Rule> = {
  // side view; body roughly horizontal and straight
  pushup: { signal: (s) => s.elbow, vis: (s) => s.armVis, low: 105, high: 150, gate: (f, s) => f.tilt > 50 && s.line > 140 },
  // side or front view; torso fairly upright. `high` 145 (not 160): MediaPipe world-landmark knee angles
  // read only ~149–163° when standing tall (R-01 bench, 2026-11-24), so 160 missed whole reps.
  squat: { signal: (s) => s.knee, vis: (s) => s.vis, low: 125, high: 145, gate: (f) => f.tilt < 55 },
  // front or side view; upright; each arm counted separately
  curl: { signal: (s) => s.elbow, vis: (s) => s.armVis, low: 70, high: 135, gate: (f) => f.tilt < 40, perSide: true },
};

/**
 * minVis: joints must be at least this visible. confirmFrames: a phase change must hold this many frames.
 * minRepSec: fastest allowed rep. maxDegPerSec: faster joint "jumps" are glitches (scene cut, person
 * leaving frame) and are treated as unclear (R-01 bench: a cross-fade produced a false squat).
 */
// confirmFrames 1 (was 2): with 2, a quick bounce at the top (< ~130 ms at 15 fps) never confirmed "up" and
// fast reps were lost (owner phone test, 2026-11-25). Single-frame noise is still blocked by the low/high
// hysteresis gap and the maxDegPerSec jump filter.
export const DEFAULTS = { minVis: 0.5, confirmFrames: 1, minRepSec: 0.4, maxDegPerSec: 600, mergeSec: 0.6 };

type Track = {
  phase: "up" | "down" | "unknown";
  pending: "up" | "down" | null;
  streak: number;
  lastRepT: number;
  reps: number;
  last: { t: number; a: number } | null;
};

export type CounterState = { reps: number; unclear: boolean; phase: "up" | "down" | "unknown"; perSide: { left: number; right: number } };

/** Hysteresis + debounce rep counter. A rep = extended → contracted → extended, all on clear frames. */
export function createCounter(kind: Kind, opts: Partial<typeof DEFAULTS> = {}) {
  const rule = RULES[kind];
  const o = { ...DEFAULTS, ...opts };
  const mk = (): Track => ({ phase: "unknown", pending: null, streak: 0, lastRepT: -Infinity, reps: 0, last: null });
  const tracks = { left: mk(), right: mk() };
  let unclearFrames = 0;
  let frames = 0;
  let total = 0; // per-side rules: reps after merging simultaneous two-arm completions
  let lastArm: { side: "l" | "r"; t: number } | null = null;

  function stepTrack(tr: Track, f: Features, s: Side): boolean {
    if (!(rule.vis(s) >= o.minVis) || (rule.gate && !rule.gate(f, s))) return false;
    const a = rule.signal(s);
    if (!Number.isFinite(a)) return false;
    const prev = tr.last;
    tr.last = { t: f.t, a };
    if (prev && f.t > prev.t && Math.abs(a - prev.a) / (f.t - prev.t) > o.maxDegPerSec) {
      // implausible jump → continuity lost: unclear, and the half-done rep is dropped (never guessed)
      tr.pending = null;
      tr.streak = 0;
      tr.phase = "unknown";
      return false;
    }
    let target: "up" | "down" | null = a <= rule.low ? "down" : a >= rule.high ? "up" : null;
    // counting starts only after the person has been seen in the extended ("ready") position
    if (tr.phase === "unknown" && target === "down") target = null;
    if (!target || target === tr.phase) {
      tr.pending = null;
      tr.streak = 0;
      return true;
    }
    if (tr.pending === target) tr.streak++;
    else {
      tr.pending = target;
      tr.streak = 1;
    }
    if (tr.streak >= o.confirmFrames) {
      if (tr.phase === "down" && target === "up" && f.t - tr.lastRepT >= o.minRepSec) {
        tr.reps++;
        tr.lastRepT = f.t;
      }
      tr.phase = target;
      tr.pending = null;
      tr.streak = 0;
    }
    return true;
  }

  return {
    step(f: Features | null): CounterState {
      frames++;
      let clear = false;
      if (f) {
        if (rule.perSide) {
          const before = { l: tracks.left.reps, r: tracks.right.reps };
          const a = stepTrack(tracks.left, f, f.left);
          const b = stepTrack(tracks.right, f, f.right);
          clear = a || b;
          // both arms finishing within mergeSec = ONE two-arm rep; alternating arms = one rep each
          for (const s of ["l", "r"] as const) {
            if ((s === "l" ? tracks.left : tracks.right).reps === before[s]) continue;
            if (lastArm && lastArm.side !== s && f.t - lastArm.t <= o.mergeSec) lastArm = null; // paired with the other arm
            else {
              total++;
              lastArm = { side: s, t: f.t };
            }
          }
        } else {
          // use the better-seen side (side views hide one half of the body)
          const s = rule.vis(f.left) >= rule.vis(f.right) ? f.left : f.right;
          clear = stepTrack(tracks.left, f, s);
        }
      }
      if (!clear) unclearFrames++;
      const reps = rule.perSide ? total : tracks.left.reps;
      return { reps, unclear: !clear, phase: tracks.left.phase, perSide: { left: tracks.left.reps, right: tracks.right.reps } };
    },
    stats: () => ({ frames, unclearFrames }),
  };
}

/** Plank hold timer: counts seconds while the body is horizontal, straight and clearly visible. */
export function createHoldTimer(opts: { minVis?: number; minLine?: number; minTilt?: number; maxGapSec?: number } = {}) {
  const o = { minVis: 0.5, minLine: 155, minTilt: 60, maxGapSec: 0.5, ...opts };
  let held = 0;
  let lastT: number | null = null;
  let lastOk = false;
  return {
    step(f: Features | null): { heldSec: number; holding: boolean } {
      const s = f ? (f.left.vis >= f.right.vis ? f.left : f.right) : null;
      const ok = !!f && !!s && s.vis >= o.minVis && s.line >= o.minLine && f.tilt >= o.minTilt;
      if (f && ok && lastOk && lastT !== null && f.t - lastT <= o.maxGapSec) held += f.t - lastT;
      if (f) lastT = f.t;
      lastOk = ok;
      return { heldSec: held, holding: ok };
    },
  };
}
