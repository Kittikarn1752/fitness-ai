"use client";

/**
 * Parametric, original SVG exercise figures.
 * A pose is a set of joint coordinates in a 200×160 box (floor at y≈148).
 * The same renderer draws every exercise, which keeps the style consistent
 * (VISUAL_DIRECTION.md §8). Muscles are tinted with --muscle-1 (primary)
 * and --muscle-2 (secondary).
 */
import { cx } from "./ui";

export type P = [number, number];
export type Limb3 = { s?: P; a: P; b: P; c?: P }; // arm: s→a(elbow)→b(wrist); leg: hip→a(knee)→b(ankle)→c(toe)
export type Pose = {
  head: P;
  neck: P;
  hip: P;
  nearArm: Limb3;
  farArm: Limb3;
  nearLeg: Limb3;
  farLeg: Limb3;
  hold?: "none" | "near" | "both" | "chest"; // dumbbell placement
};

export type Muscle =
  | "chest"
  | "back"
  | "lats"
  | "core"
  | "lowerback"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "adductors"
  | "calves"
  | "traps";

export type Prop = "bench-flat" | "box" | "mat" | null;

const W = { torso: 18, upper: 9.5, fore: 8, thigh: 13, shin: 10 };

/** Fit the viewBox to the poses so figures fill their frame (floor always included). */
export function fitBox(poses: Pose[], pad = 16, aspect = 1.25): string {
  const xs: number[] = [];
  const ys: number[] = [149];
  for (const p of poses) {
    const pts: P[] = [p.head, p.neck, p.hip, p.nearArm.a, p.nearArm.b, p.farArm.a, p.farArm.b, p.nearLeg.a, p.nearLeg.b, p.farLeg.a, p.farLeg.b];
    for (const q of [p.nearArm.s, p.farArm.s, p.nearLeg.s, p.farLeg.s, p.nearLeg.c, p.farLeg.c]) if (q) pts.push(q);
    for (const [x, y] of pts) { xs.push(x); ys.push(y); }
    xs.push(p.head[0] - 10, p.head[0] + 10); ys.push(p.head[1] - 10);
  }
  let x0 = Math.min(...xs) - pad;
  const x1 = Math.max(...xs) + pad;
  let y0 = Math.min(...ys) - pad;
  const y1 = Math.max(...ys) + 6;
  let w = x1 - x0, h = y1 - y0;
  if (w / h < aspect) { const nw = h * aspect; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / aspect; y0 -= nh - h; h = nh; }
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}

function seg(a: P, b: P, w: number, color: string, key: string, opacity = 1) {
  return (
    <line
      key={key}
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}
const mid = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function Dumbbell({ at, vertical, color }: { at: P; vertical?: boolean; color: string }) {
  const [x, y] = at;
  return vertical ? (
    <g>
      <rect x={x - 6} y={y - 12} width={12} height={5} rx={1.5} fill={color} />
      <rect x={x - 6} y={y + 7} width={12} height={5} rx={1.5} fill={color} />
      <line x1={x} y1={y - 8} x2={x} y2={y + 8} stroke={color} strokeWidth={3} />
    </g>
  ) : (
    <g>
      <rect x={x - 12} y={y - 6} width={5} height={12} rx={1.5} fill={color} />
      <rect x={x + 7} y={y - 6} width={5} height={12} rx={1.5} fill={color} />
      <line x1={x - 8} y1={y} x2={x + 8} y2={y} stroke={color} strokeWidth={3} />
    </g>
  );
}

function PropArt({ prop, color }: { prop: Prop; color: string }) {
  if (prop === "bench-flat")
    return (
      <g fill={color} opacity={0.9}>
        <rect x={56} y={110} width={96} height={7} rx={3} />
        <rect x={66} y={117} width={5} height={30} />
        <rect x={136} y={117} width={5} height={30} />
      </g>
    );
  if (prop === "box")
    return (
      <g fill={color} opacity={0.9}>
        <rect x={78} y={110} width={40} height={7} rx={3} />
        <rect x={82} y={117} width={5} height={30} />
        <rect x={110} y={117} width={5} height={30} />
      </g>
    );
  if (prop === "mat") return <rect x={20} y={146} width={170} height={4} rx={2} fill={color} opacity={0.7} />;
  return null;
}

export function Figure({
  pose,
  primary = [],
  secondary = [],
  prop = null,
  variant = "art",
}: {
  pose: Pose;
  primary?: Muscle[];
  secondary?: Muscle[];
  prop?: Prop;
  variant?: "art" | "ui";
}) {
  const body = variant === "art" ? "var(--art-figure)" : "var(--figure)";
  const far = variant === "art" ? "var(--art-figure-far)" : "var(--figure-far)";
  const ink = variant === "art" ? "var(--art-line)" : "var(--fg-2)";
  const tone = (m: Muscle) =>
    primary.includes(m) ? "var(--muscle-1)" : secondary.includes(m) ? "var(--muscle-2)" : null;
  const any = (...ms: Muscle[]) => ms.map(tone).find(Boolean) ?? null;

  const { head, neck, hip, nearArm, farArm, nearLeg, farLeg } = pose;
  const nS = nearArm.s ?? mid(neck, hip, 0.09);
  const fS = farArm.s ?? [nS[0] - 2, nS[1] - 1];
  const nH = nearLeg.s ?? hip;
  const fH = farLeg.s ?? [hip[0] - 2, hip[1]];

  const els: React.ReactNode[] = [];
  // far side first (depth)
  els.push(seg(fH, farLeg.a, W.thigh, far, "fl1"), seg(farLeg.a, farLeg.b, W.shin, far, "fl2"));
  if (farLeg.c) els.push(seg(farLeg.b, farLeg.c, 6, far, "fl3"));
  els.push(seg(fS, farArm.a, W.upper, far, "fa1"), seg(farArm.a, farArm.b, W.fore, far, "fa2"));

  // torso + head
  els.push(seg(neck, hip, W.torso, body, "torso"));
  const torsoT = any("back", "lats", "lowerback");
  if (torsoT) els.push(seg(mid(neck, hip, 0.12), mid(neck, hip, 0.85), W.torso - 7, torsoT, "m-back", 0.95));
  const chestT = tone("chest");
  if (chestT) els.push(seg(mid(neck, hip, 0.1), mid(neck, hip, 0.42), W.torso - 5, chestT, "m-chest"));
  const coreT = tone("core");
  if (coreT) els.push(seg(mid(neck, hip, 0.5), mid(neck, hip, 0.9), W.torso - 7, coreT, "m-core"));
  const trapT = tone("traps");
  if (trapT) els.push(seg(neck, mid(neck, hip, 0.12), W.torso - 6, trapT, "m-traps"));
  els.push(<circle key="head" cx={head[0]} cy={head[1]} r={10} fill={body} />);

  // near leg
  els.push(seg(nH, nearLeg.a, W.thigh, body, "nl1"), seg(nearLeg.a, nearLeg.b, W.shin, body, "nl2"));
  if (nearLeg.c) els.push(seg(nearLeg.b, nearLeg.c, 6, body, "nl3"));
  const thighT = any("quads", "hamstrings", "adductors");
  if (thighT) els.push(seg(mid(nH, nearLeg.a, 0.18), mid(nH, nearLeg.a, 0.86), W.thigh - 5, thighT, "m-thigh"));
  const calfT = tone("calves");
  if (calfT) els.push(seg(mid(nearLeg.a, nearLeg.b, 0.15), mid(nearLeg.a, nearLeg.b, 0.7), W.shin - 4, calfT, "m-calf"));
  const gluteT = tone("glutes");
  if (gluteT) els.push(<circle key="m-glute" cx={nH[0]} cy={nH[1]} r={7.5} fill={gluteT} />);

  // near arm
  els.push(seg(nS, nearArm.a, W.upper, body, "na1"), seg(nearArm.a, nearArm.b, W.fore, body, "na2"));
  const upperT = any("biceps", "triceps");
  if (upperT) els.push(seg(mid(nS, nearArm.a, 0.22), mid(nS, nearArm.a, 0.85), W.upper - 4, upperT, "m-upper"));
  const foreT = tone("forearms");
  if (foreT) els.push(seg(mid(nearArm.a, nearArm.b, 0.15), mid(nearArm.a, nearArm.b, 0.7), W.fore - 3, foreT, "m-fore"));
  const shT = tone("shoulders");
  if (shT) els.push(<circle key="m-sh" cx={nS[0]} cy={nS[1]} r={6.5} fill={shT} />);

  // equipment
  const hold = pose.hold ?? "none";
  const db = variant === "art" ? "var(--art-line)" : "var(--fg-2)";
  if (hold === "chest") els.push(<Dumbbell key="db-c" at={nearArm.b} vertical color={db} />);
  if (hold === "near" || hold === "both") els.push(<Dumbbell key="db-n" at={nearArm.b} color={db} />);
  if (hold === "both") {
    // far dumbbell drawn faintly behind is implied; keep one visible to avoid clutter
  }

  return (
    <g>
      <line x1={-200} y1={149} x2={400} y2={149} stroke={ink} strokeWidth={1.5} opacity={0.35} strokeLinecap="round" />
      <ellipse cx={(nearLeg.b[0] + farLeg.b[0]) / 2} cy={150} rx={30} ry={2.5} fill={ink} opacity={0.08} />
      <PropArt prop={prop} color={variant === "art" ? "var(--art-figure-far)" : "var(--surface-3)"} />
      {els}
    </g>
  );
}

/** One framed panel with an optional numbered badge. */
export function PosePanel({
  pose,
  primary,
  secondary,
  prop,
  badge,
  label,
  className,
  variant = "art",
  title,
  frame,
}: {
  frame?: Pose[];
  pose: Pose;
  primary?: Muscle[];
  secondary?: Muscle[];
  prop?: Prop;
  badge?: string;
  label?: string;
  className?: string;
  variant?: "art" | "ui";
  title?: string;
}) {
  return (
    <figure className={cx("relative overflow-hidden rounded-[var(--radius-card)]", variant === "art" ? "bg-art-bg" : "bg-surface-2", className)}>
      <svg viewBox={fitBox(frame ?? [pose])} className="block h-full w-full" role="img" aria-label={title ?? label ?? "exercise pose"}>
        <Figure pose={pose} primary={primary} secondary={secondary} prop={prop} variant={variant} />
      </svg>
      {badge && (
        <figcaption
          className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{ background: "var(--art-line)", color: "var(--art-bg)" }}
        >
          {badge}
          {label && <span className="font-medium opacity-80">{label}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** Start/End pair in one SVG (used for thumbnails); `loop` crossfades between them. */
export function PoseThumb({
  start,
  end,
  primary,
  secondary,
  prop,
  className,
  loop = false,
  variant = "art",
  title,
}: {
  start: Pose;
  end: Pose;
  primary?: Muscle[];
  secondary?: Muscle[];
  prop?: Prop;
  className?: string;
  loop?: boolean;
  variant?: "art" | "ui";
  title: string;
}) {
  return (
    <div className={cx("relative overflow-hidden rounded-[var(--radius-card)]", variant === "art" ? "bg-art-bg" : "bg-surface-2", className)}>
      <svg viewBox={fitBox([start, end])} className="block h-full w-full" role="img" aria-label={title}>
        <g className={loop ? "pose-loop-a" : undefined} opacity={loop ? undefined : 0.35}>
          <Figure pose={start} primary={primary} secondary={secondary} prop={prop} variant={variant} />
        </g>
        <g className={loop ? "pose-loop-b" : undefined}>
          <Figure pose={end} primary={primary} secondary={secondary} prop={loop ? null : prop} variant={variant} />
        </g>
      </svg>
    </div>
  );
}
