"use client";

/**
 * Minimal front/back body map. Regions are keyboard-focusable toggle buttons
 * (Enter/Space) and also work as a read-only "muscles worked" legend.
 */
import type { KeyboardEvent } from "react";
import { useT } from "@/lib/i18n";
import { GROUP_LABEL, type MuscleGroup } from "@/mock/exercises";

export function useBodyMapLabels() {
  const t = useT();
  return {
    ...Object.fromEntries((Object.keys(GROUP_LABEL) as MuscleGroup[]).map((g) => [g, t.l(GROUP_LABEL[g])])),
    front: t("ด้านหน้า", "Front"),
    back: t("ด้านหลัง", "Back"),
  } as Record<MuscleGroup, string> & { front: string; back: string };
}

type Region = { g: MuscleGroup; d: string };

const FRONT: Region[] = [
  { g: "shoulders", d: "M31 30a7 6 0 1 1 0.1 0ZM69 30a7 6 0 1 1 0.1 0Z" },
  { g: "chest", d: "M37 31h26v12c-4 3-9 4-13 4s-9-1-13-4Z" },
  { g: "arms", d: "M24 36l6 2-3 24-6-1ZM76 36l-6 2 3 24 6-1Z" },
  { g: "core", d: "M39 48h22l-2 22H41Z" },
  { g: "legs", d: "M39 74h10l-1 44h-8ZM51 74h10l-1 44h-8Z" },
];
const BACK: Region[] = [
  { g: "shoulders", d: "M31 30a7 6 0 1 1 0.1 0ZM69 30a7 6 0 1 1 0.1 0Z" },
  { g: "back", d: "M37 30h26l-3 30H40Z" },
  { g: "arms", d: "M24 36l6 2-3 24-6-1ZM76 36l-6 2 3 24 6-1Z" },
  { g: "glutes", d: "M39 62h22l1 12H38Z" },
  { g: "legs", d: "M39 76h10l-1 42h-8ZM51 76h10l-1 42h-8Z" },
];
const SILHOUETTE =
  "M50 6a9 9 0 1 1 0 18a9 9 0 1 1 0-18Zm-14 21h28c5 0 9 3 10 8l6 28-6 2-6-24-1 0 1 34 1 46h-10l-3-40h-2l-3 40H41l1-46 1-34h-1l-6 24-6-2 6-28c1-5 5-8 10-8Z";

export function BodyMap({
  selected = [],
  primary = [],
  secondary = [],
  onToggle,
  labels,
  className,
}: {
  selected?: MuscleGroup[];
  primary?: MuscleGroup[];
  secondary?: MuscleGroup[];
  onToggle?: (g: MuscleGroup) => void;
  labels: Record<MuscleGroup, string> & { front: string; back: string };
  className?: string;
}) {
  const fill = (g: MuscleGroup) =>
    selected.includes(g) || primary.includes(g)
      ? "var(--muscle-1)"
      : secondary.includes(g)
        ? "var(--muscle-2)"
        : "color-mix(in srgb, var(--fg) 16%, transparent)";
  const interactive = !!onToggle;
  const key = (g: MuscleGroup) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle?.(g);
    }
  };
  const view = (regions: Region[], title: string, x: number) => (
    <g transform={`translate(${x} 0)`}>
      <path d={SILHOUETTE} fill="var(--surface-2)" stroke="var(--line)" />
      {regions.map((r) => (
        <path
          key={r.g + title}
          d={r.d}
          fill={fill(r.g)}
          stroke="var(--bg)"
          strokeWidth={0.8}
          {...(interactive
            ? {
                role: "button",
                tabIndex: 0,
                "aria-pressed": selected.includes(r.g),
                "aria-label": `${labels[r.g]} (${title})`,
                onClick: () => onToggle?.(r.g),
                onKeyDown: key(r.g),
                className: "cursor-pointer transition-opacity hover:opacity-80 focus:outline-none focus-visible:stroke-[var(--focus)] focus-visible:[stroke-width:2]",
              }
            : {})}
        />
      ))}
      <text x={50} y={130} textAnchor="middle" fontSize={8} fill="var(--fg-2)">
        {title}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 200 134" className={className} role={interactive ? "group" : "img"} aria-label={interactive ? undefined : labels.front}>
      {view(FRONT, labels.front, 0)}
      {view(BACK, labels.back, 100)}
    </svg>
  );
}
