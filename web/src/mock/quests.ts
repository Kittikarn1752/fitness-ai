/**
 * MOCK daily quest + streak data.
 * Rule shown in the prototype (CLAUDE.md product invariant):
 *  - Signing in shows today's flame state.
 *  - Completing ALL of today's quest tasks before the user's local midnight
 *    keeps/advances the streak (flame "lit").
 *  - Not finished yet → "ember" (at risk). Missed by cutoff → "out", streak resets.
 * Real timezone/DST/cutoff logic will live server-side and be covered by tests.
 */
import type { FlameState } from "@/components/art";
import type { L } from "@/lib/i18n";

export type QuestTask = { id: string; label: L; detail: L; href?: string };

export const QUEST_TASKS: QuestTask[] = [
  {
    id: "workout",
    label: { th: "ออกกำลังกายตามแผนวันนี้", en: "Finish today's workout" },
    detail: { th: "ร่างกายส่วนล่าง · 30 นาที", en: "Lower Body · 30 min" },
    href: "/session",
  },
  { id: "walk", label: { th: "เดิน 10 นาที", en: "Walk 10 minutes" }, detail: { th: "เดินเร็วสบาย ๆ", en: "Easy brisk walk" } },
  { id: "stretch", label: { th: "ยืดเหยียด 5 นาที", en: "Stretch 5 minutes" }, detail: { th: "ยืดเบา ๆ หลังออกกำลังกาย", en: "Gentle cool-down stretch" } },
];

/** Streak before today (mock). */
export const STREAK_DAYS = 12;
export const BEST_STREAK = 18;

export function flameState(done: string[]): FlameState {
  return QUEST_TASKS.every((q) => done.includes(q.id)) ? "lit" : "ember";
}

/** Mock month history: day-of-month → state. Today = 22. */
export const TODAY = 22;
export const MONTH_HISTORY: Record<number, FlameState> = Object.fromEntries(
  Array.from({ length: 21 }, (_, i) => {
    const d = i + 1;
    return [d, d === 9 ? "out" : d < 9 ? (d % 4 === 0 ? "out" : "lit") : "lit"];
  }),
) as Record<number, FlameState>;

/** Mock time left until local midnight (static so screenshots are stable). */
export const TIME_LEFT = { h: 4, m: 12, s: 36 };
