/**
 * Daily flame rules (CLAUDE.md invariant, Docs/ARCHITECTURE.md §6) — pure and server-safe.
 *  • "lit"   — today's quest is complete → streak includes today
 *  • "ember" — today not complete yet, but yesterday was → streak still alive (at risk)
 *  • "out"   — neither today nor yesterday complete → streak is 0
 * Dates are the user's LOCAL calendar dates (YYYY-MM-DD) in their IANA timezone.
 * The server clock is the only clock; the client's clock is never trusted.
 */
export type Flame = "lit" | "ember" | "out";

/** Local calendar date (YYYY-MM-DD) for an instant in a timezone. */
export function localDate(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Seconds until the next local midnight (DST-safe: measured against the real next local day). */
export function secondsToLocalMidnight(now: Date, timeZone: string): number {
  const today = localDate(now, timeZone);
  // step forward in 15-minute increments until the local date changes, then refine by the minute
  let t = now.getTime();
  const step = 15 * 60 * 1000;
  while (localDate(new Date(t), timeZone) === today) t += step;
  t -= step;
  while (localDate(new Date(t), timeZone) === today) t += 60 * 1000;
  const boundary = new Date(t);
  boundary.setUTCSeconds(0, 0);
  return Math.max(0, Math.round((boundary.getTime() - now.getTime()) / 1000));
}

export function addDays(ymd: string, n: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Flame state, current streak and best streak from the set of completed local dates. */
export function computeStreak(completedDates: Iterable<string>, today: string): { flame: Flame; current: number; best: number } {
  const done = new Set(completedDates);
  const yesterday = addDays(today, -1);
  const flame: Flame = done.has(today) ? "lit" : done.has(yesterday) ? "ember" : "out";

  let current = 0;
  if (flame !== "out") {
    let d = flame === "lit" ? today : yesterday;
    while (done.has(d)) {
      current++;
      d = addDays(d, -1);
    }
  }

  let best = 0;
  for (const d of done) {
    if (done.has(addDays(d, -1))) continue; // not the start of a run
    let n = 0;
    let x = d;
    while (done.has(x)) {
      n++;
      x = addDays(x, 1);
    }
    best = Math.max(best, n);
  }
  return { flame, current, best: Math.max(best, current) };
}

export const QUEST_TASK_IDS = ["workout", "walk", "stretch"] as const;
export type QuestTaskId = (typeof QUEST_TASK_IDS)[number];
export const isQuestComplete = (t: Record<QuestTaskId, boolean>) => QUEST_TASK_IDS.every((k) => t[k]);
