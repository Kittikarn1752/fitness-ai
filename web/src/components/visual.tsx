"use client";

/**
 * ExerciseVisual — the hybrid approved 2026-11-22:
 *  • motion: flow-exercise-dataset SVG frames (CC0, AI-generated, pending form review),
 *    recoloured to the active theme with a CSS mask;
 *  • muscles: our own body-map highlight (primary/secondary) overlaid in the corner;
 *  • fallback: our parametric SVG figure when no Flow frames exist for an exercise.
 * One shared ticker drives every animation on the page; reduced motion → static frame.
 */
import { useSyncExternalStore } from "react";
import { BodyMap, useBodyMapLabels } from "./bodymap";
import { PosePanel, PoseThumb } from "./pose";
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
function useFlowFrame(active: boolean) {
  const t = useSyncExternalStore(active ? subscribe : () => () => {}, () => tick, () => 0);
  return active ? SEQ[t] : 1;
}

export const flowSrc = (id: string, i: number) => `/art/flow/${id}/frame-0${i}.svg`;

function MaskLayer({ src, opacity, tone = "var(--fg-2)" }: { src: string; opacity: number; tone?: string }) {
  return (
    <span
      aria-hidden
      className="absolute inset-[6%]"
      style={{
        opacity,
        background: tone,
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
}: {
  e: Exercise;
  mode?: VisualMode;
  /** overlay our primary/secondary muscle highlight */
  map?: boolean;
  className?: string;
  playing?: boolean;
}) {
  const t = useT();
  const labels = useBodyMapLabels();
  const live = mode === "loop" && playing && !!e.flow;
  const frame = useFlowFrame(live);
  const title = t.l(e.name);
  const g = groupsFor(e);

  const muscleMap = map && (
    <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-[34%] max-w-[120px] rounded-[10px] bg-bg/70 p-1 backdrop-blur-sm">
      <BodyMap primary={g.primary} secondary={g.secondary} labels={labels} className="w-full" />
    </span>
  );

  if (!e.flow) {
    return (
      <div className={cx("relative", className)}>
        {typeof mode === "number" ? (
          <PosePanel frame={[e.start, e.end]} pose={mode === 0 ? e.start : e.end} primary={e.primary} secondary={e.secondary} prop={e.prop} variant="ui" className="h-full w-full" title={title} />
        ) : (
          <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} prop={e.prop} loop={mode === "loop" && playing} variant="ui" className="h-full w-full" title={title} />
        )}
        {muscleMap}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={title}
      className={cx("relative overflow-hidden rounded-[var(--radius-card)]", className)}
      style={{ background: "radial-gradient(120% 90% at 50% 35%, var(--surface-3) 0%, var(--surface-2) 70%)" }}
    >
      {mode === "ghost" ? (
        <>
          <MaskLayer src={flowSrc(e.flow, 0)} opacity={0.22} />
          <MaskLayer src={flowSrc(e.flow, 2)} opacity={1} />
        </>
      ) : (
        [0, 1, 2].map((i) => <MaskLayer key={i} src={flowSrc(e.flow!, i)} opacity={(typeof mode === "number" ? mode : frame) === i ? 1 : 0} />)
      )}
      {muscleMap}
    </div>
  );
}
