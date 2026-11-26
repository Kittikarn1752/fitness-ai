"use client";

/**
 * Original SVG art for the prototype (no third-party assets).
 * Flame (3 states), wordmark, coach mark, rest ring, equipment glyphs.
 */
import { useId } from "react";
import { cx } from "./ui";

export type FlameState = "lit" | "ember" | "out";

export function Flame({
  state = "lit",
  size = 24,
  className,
  animate = true,
  title,
}: {
  state?: FlameState;
  size?: number;
  className?: string;
  animate?: boolean;
  title?: string;
}) {
  const id = useId();
  const path =
    "M12 1.8c.6 3.2 2.9 4.9 4.6 7 1.9 2.3 3.1 4.7 3.1 7.4 0 4.3-3.5 7.6-7.7 7.6S4.3 20.5 4.3 16.2c0-2.6 1-4.4 2.4-6 .3 1.7 1.2 2.9 2.4 3.4-.4-4.6 1.1-8.6 2.9-11.8Z";
  const inner =
    "M12 12.2c.4 1.6 1.6 2.4 2.4 3.6.6.9.9 1.7.9 2.6 0 1.9-1.5 3.3-3.3 3.3s-3.3-1.4-3.3-3.3c0-1.4.7-2.4 1.6-3.2.1.8.5 1.3 1 1.6-.2-1.8.2-3.3.7-4.6Z";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 26"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={cx(state === "lit" && animate && "flame-flicker", className)}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--flame-core)" />
          <stop offset="1" stopColor="var(--flame-tip)" />
        </linearGradient>
      </defs>
      {state === "out" ? (
        <>
          <path d={path} fill="none" stroke="var(--fg-3)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 0.5c-1 1.2 1 1.8 0 3.2" fill="none" stroke="var(--fg-3)" strokeWidth="1.2" strokeLinecap="round" opacity=".7" />
        </>
      ) : (
        <>
          <path d={path} fill={state === "lit" ? `url(#${id}-g)` : "var(--flame)"} opacity={state === "lit" ? 1 : 0.45} />
          {state === "lit" && <path d={inner} fill="#fff3c4" opacity=".85" />}
        </>
      )}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 font-display text-xl font-semibold tracking-tight", className)}>
      <span aria-hidden className="size-2 rounded-full bg-accent" />
      <span>
        Fit<span className="text-accent">Duel</span>
      </span>
    </span>
  );
}

/** Abstract coach mark: rounded square + pulse arc. Deliberately not a robot/brain/sparkle. */
export function CoachMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--surface-3)" stroke="var(--line)" />
      <path d="M7 18h4l2.5-6 3.5 10 2.5-7H25" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RestRing({
  remaining,
  total,
  size = 240,
  label,
  live = true,
}: {
  remaining: number;
  total: number;
  size?: number;
  label: string;
  live?: boolean;
}) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const mm = Math.floor(remaining / 60);
  const ss = String(Math.max(0, remaining % 60)).padStart(2, "0");
  return (
    <div className={cx("relative grid place-items-center rounded-full", live && "live-glow")} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: "stroke-dashoffset 1s linear" }}
        />
      </svg>
      <div className="text-center" role="timer" aria-live="off">
        <div className="tabular font-display font-semibold leading-none" style={{ fontSize: size * 0.27 }}>
          {mm}:{ss}
        </div>
        <div className="mt-2 text-sm text-fg-2">{label}</div>
      </div>
    </div>
  );
}

/* ------------ Equipment glyphs (1.75px outline, 24 grid) ------------ */
const glyph = {
  bodyweight: (
    <>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M5 9l7 1 7-1M12 10v5l-3 6M12 15l3 6" />
    </>
  ),
  dumbbells: (
    <>
      <path d="M7 12h10" />
      <rect x="3.5" y="8" width="3.5" height="8" rx="1" />
      <rect x="17" y="8" width="3.5" height="8" rx="1" />
      <path d="M2 10.5v3M22 10.5v3" />
    </>
  ),
  bands: (
    <>
      <path d="M4 18c3-8 13-4 16-12" />
      <path d="M4 18c1 1 2.5 1 3.5 0M16.5 6c1-1 2.5-1 3.5 0" />
    </>
  ),
  bench: (
    <>
      <rect x="3" y="9" width="18" height="3" rx="1" />
      <path d="M6 12v6M18 12v6M4 18h4M16 18h4" />
    </>
  ),
  mat: (
    <>
      <rect x="3" y="7" width="14" height="10" rx="1.5" />
      <path d="M17 7a3 3 0 0 1 0 10" />
      <circle cx="17" cy="12" r="2" />
    </>
  ),
  kettlebell: (
    <>
      <path d="M9 8a3 3 0 1 1 6 0" />
      <path d="M7.5 9.5h9l1.2 3a6 6 0 1 1-11.4 0z" />
    </>
  ),
  barbell: (
    <>
      <path d="M2 12h20" />
      <rect x="4.5" y="7" width="2.5" height="10" rx=".8" />
      <rect x="17" y="7" width="2.5" height="10" rx=".8" />
    </>
  ),
  machine: (
    <>
      <rect x="4" y="3" width="4" height="18" rx="1" />
      <path d="M8 6h9v4M17 10v8M13 18h8M8 14h5" />
    </>
  ),
  pullupbar: (
    <>
      <path d="M3 5h18M5 5v14M19 5v14" />
    </>
  ),
} as const;

export type EquipmentId = keyof typeof glyph;
export const EQUIPMENT_IDS = Object.keys(glyph) as EquipmentId[];

export function EquipmentIcon({ id, className, title }: { id: EquipmentId; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cx("size-5", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {glyph[id]}
    </svg>
  );
}
