/**
 * Demo-mode plan helpers. The real engine lives in `@/lib/plan-engine`
 * (used by the server in real mode); this file pins a fixed "today" so the
 * offline demo looks the same every time.
 */
import type { L } from "@/lib/i18n";
import type { Profile } from "@/lib/prefs";
import { alternativesFor as altFor, generateWeek, planReasons as reasons, type PlanDay } from "@/lib/plan-engine";
import { EXERCISES } from "./exercises";

export type { DayStatus, PlanDay } from "@/lib/plan-engine";

export const DOW: L[] = [
  { th: "จันทร์", en: "Monday" },
  { th: "อังคาร", en: "Tuesday" },
  { th: "พุธ", en: "Wednesday" },
  { th: "พฤหัสบดี", en: "Thursday" },
  { th: "ศุกร์", en: "Friday" },
  { th: "เสาร์", en: "Saturday" },
  { th: "อาทิตย์", en: "Sunday" },
];
export const DOW_SHORT: L[] = [
  { th: "จ", en: "M" },
  { th: "อ", en: "T" },
  { th: "พ", en: "W" },
  { th: "พฤ", en: "T" },
  { th: "ศ", en: "F" },
  { th: "ส", en: "S" },
  { th: "อา", en: "S" },
];

/** Demo "today" = Wednesday of week 3. */
export const TODAY_DOW = 2;
export const WEEK_NO = 3;

export function buildPlan(p: Profile, overrides: Record<string, string[]> = {}): PlanDay[] {
  // demo: days before "today" count as done so the week looks lived-in
  return generateWeek(p, EXERCISES, TODAY_DOW, overrides).map((d) => (d.status === "past" ? { ...d, status: "done" } : d));
}

export function orderDays(days: PlanDay[], weekStart: "mon" | "sun") {
  return weekStart === "sun" ? [days[6], ...days.slice(0, 6)] : days;
}
export function todayDay(days: PlanDay[]) {
  return days.find((d) => d.isToday) ?? days.find((d) => d.status === "today") ?? days[TODAY_DOW];
}
export function nextWorkout(days: PlanDay[]) {
  const today = days.findIndex((d) => d.status === "today");
  return days.find((d, i) => i > (today < 0 ? TODAY_DOW : today) && d.kind === "workout");
}
export const alternativesFor = (id: string, p: Profile) => altFor(id, p, EXERCISES);
export const planReasons = (p: Profile) => reasons(p);
