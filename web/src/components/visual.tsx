"use client";

/**
 * ExerciseVisual — owner-approved hybrid (2026-11-22/23):
 *  • motion: flow-exercise-dataset SVG frames (CC0, AI-generated, pending form review),
 *    recoloured to the active theme with a CSS mask and lit like a film still;
 *  • muscles: our own body-map highlight (primary/secondary) overlaid in the corner.
 * Only exercises that exist with Flow frames are in the app (DECISIONS.md, 2026-11-23).
 * One shared ticker drives every animation on the page; reduced motion → static frame.
 */
import { useSyncExternalStore } from "react";
import { BodyMap, useBodyMapLabels } from "./bodymap";
import { cx } from "./ui";
import { useT } from "@/lib/i18n";
import { groupsFor, type Exercise } from "@/mock/exercises";

const SEQ = [0, 1, 2, 1];
const FRAME_MS = 180;

/* ---------- shared ticker (one interval for the whole page) ---------- */
let tick = 0;
let timer: number | null = null;
const subs = new Set<() => void>();
function subscribe(cb: () => void) {
  subs.add(cb);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!timer && !reduced) {
    timer = window.setInterval(() => {
      tick = (tick + 1) % SEQ.length;
      subs.forEach((f) => f());
    }, FRAME_MS);
  }
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}
const noop = () => () => {};
function useFlowFrame(active: boolean) {
  const t = useSyncExternalStore(active ? subscribe : noop, () => tick, () => 0);
  return active ? SEQ[t] : 1;
}

export const flowSrc = (id: string, i: number) => `/art/flow/${id}/frame-0${i}.svg`;

/** Figure fill: lit from above (key light) fading to the theme's secondary tone. */
const FIGURE_FILL = "linear-gradient(180deg, var(--fg) 0%, color-mix(in srgb, var(--fg) 55%, var(--fg-2)) 55%, var(--fg-3) 100%)";

function MaskLayer({ src, opacity }: { src: string; opacity: number }) {
  return (
    <span
      aria-hidden
      className="absolute inset-[7%] transition-opacity duration-100"
      style={{
        opacity,
        background: FIGURE_FILL,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

export type VisualMode = "loop" | "ghost" | 0 | 1 | 2;

export function ExerciseVisual({
  e,
  mode = "loop",
  map = false,
  className,
  playing = true,
  stage = true,
}: {
  e: Exercise;
  mode?: VisualMode;
  /** overlay our primary/secondary muscle highlight */
  map?: boolean;
  className?: string;
  playing?: boolean;
  /** cinematic stage lighting behind the figure */
  stage?: boolean;
}) {
  const t = useT();
  const labels = useBodyMapLabels();
  const live = mode === "loop" && playing;
  const frame = useFlowFrame(live);
  const g = groupsFor(e);

  return (
    <div
      role="img"
      aria-label={t.l(e.name)}
      className={cx("relative isolate overflow-hidden rounded-[var(--radius-card)] bg-surface-2", className)}
    >
      {stage && (
        <>
          {/* key light from above + warm floor bounce + cool rim */}
          <span aria-hidden className="absolute inset-0 -z-10" style={{ background: "radial-gradient(70% 60% at 50% 18%, color-mix(in srgb, var(--accent) 16%, transparent) 0%, transparent 70%), radial-gradient(60% 30% at 50% 100%, color-mix(in srgb, var(--accent) 12%, transparent) 0%, transparent 70%), radial-gradient(40% 50% at 0% 100%, color-mix(in srgb, var(--accent-2) 10%, transparent) 0%, transparent 70%)" }} />
          <span aria-hidden className="absolute inset-x-[18%] bottom-[8%] -z-10 h-[6%] rounded-[50%] bg-black/40 blur-md" />
        </>
      )}
      {mode === "ghost" ? (
        <>
          <MaskLayer src={flowSrc(e.flow, 0)} opacity={0.2} />
          <MaskLayer src={flowSrc(e.flow, 2)} opacity={1} />
        </>
      ) : (
        [0, 1, 2].map((i) => <MaskLayer key={i} src={flowSrc(e.flow, i)} opacity={(typeof mode === "number" ? mode : frame) === i ? 1 : 0} />)
      )}
      {map && (
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-[34%] max-w-[120px] rounded-[10px] bg-bg/70 p-1 backdrop-blur-sm">
          <BodyMap primary={g.primary} secondary={g.secondary} labels={labels} className="w-full" />
        </span>
      )}
    </div>
  );
}
