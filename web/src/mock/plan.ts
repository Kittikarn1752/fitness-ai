/**
 * MOCK plan generator for the prototype.
 * Deterministic and intentionally simple: it demonstrates how goal, schedule,
 * equipment and reported limitations change the plan. It is NOT the production
 * plan engine (which must apply reviewed, deterministic safety rules server-side).
 */
import type { EquipmentId } from "@/components/art";
import type { L } from "@/lib/i18n";
import type { Profile } from "@/lib/prefs";
import { byId, EXERCISES, type Exercise, type MuscleGroup } from "./exercises";

export type DayStatus = "done" | "today" | "upcoming" | "rest";
export type PlanDay = {
  id: string; // "d0".."d6" (Mon=0)
  dow: number; // 0=Mon … 6=Sun
  kind: "workout" | "mobility" | "rest";
  title: L;
  focus: MuscleGroup[];
  minutes: number;
  exercises: string[];
  status: DayStatus;
};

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

/** Mock "today" = Wednesday of week 3. */
export const TODAY_DOW = 2;
export const WEEK_NO = 3;

const TEMPLATES: Record<string, { title: L; focus: MuscleGroup[]; ids: string[] }> = {
  "full-a": {
    title: { th: "ทั้งตัว A", en: "Full Body A" },
    focus: ["legs", "chest", "back", "core"],
    ids: ["goblet-squat", "push-up", "one-arm-row", "glute-bridge", "dead-bug"],
  },
  "full-b": {
    title: { th: "ทั้งตัว B", en: "Full Body B" },
    focus: ["legs", "shoulders", "glutes", "core"],
    ids: ["reverse-lunge", "shoulder-press", "romanian-deadlift", "knee-push-up", "dead-bug"],
  },
  lower: {
    title: { th: "ร่างกายส่วนล่าง", en: "Lower Body" },
    focus: ["legs", "glutes"],
    ids: ["goblet-squat", "romanian-deadlift", "reverse-lunge", "glute-bridge", "dead-bug"],
  },
  upper: {
    title: { th: "ร่างกายส่วนบน", en: "Upper Body" },
    focus: ["chest", "back", "shoulders", "arms"],
    ids: ["knee-push-up", "one-arm-row", "shoulder-press", "biceps-curl", "lateral-raise"],
  },
};

const PATTERNS: Record<number, number[]> = {
  1: [2],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 4, 5],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};
const ROTATION: Record<number, string[]> = {
  1: ["full-a"],
  2: ["full-a", "full-b"],
  3: ["full-a", "full-b", "full-a"],
  4: ["full-a", "lower", "upper", "full-b"],
  5: ["full-a", "mobility", "lower", "upper", "full-b"],
  6: ["full-a", "mobility", "lower", "upper", "mobility", "full-b"],
  7: ["full-a", "mobility", "lower", "upper", "mobility", "full-b", "mobility"],
};

export function available(e: Exercise, equipment: string[]) {
  const have = new Set<string>([...equipment, "bodyweight", "mat"]);
  // a sturdy chair can stand in for a bench in the prototype
  return e.equipment.every((x: EquipmentId) => have.has(x) || x === "bench");
}

const FALLBACK: Record<string, string> = {
  "goblet-squat": "glute-bridge",
  "romanian-deadlift": "glute-bridge",
  "reverse-lunge": "glute-bridge",
  "one-arm-row": "knee-push-up",
  "shoulder-press": "wall-push-up",
  "biceps-curl": "dead-bug",
  "lateral-raise": "dead-bug",
};

/** Swap rules driven by reported limitations (prototype illustration only). */
const LIMIT_SWAP: Record<string, Record<string, string>> = {
  knee: { "reverse-lunge": "glute-bridge" },
  wrist: { "push-up": "wall-push-up", "knee-push-up": "wall-push-up" },
  shoulder: { "shoulder-press": "lateral-raise" },
  lowerback: { "romanian-deadlift": "glute-bridge" },
};

function resolve(id: string, p: Profile): string {
  let cur = id;
  for (const l of p.limitations) cur = LIMIT_SWAP[l]?.[cur] ?? cur;
  let e = byId(cur)!;
  let guard = 0;
  while (!available(e, p.equipment) && guard++ < 4) {
    cur = FALLBACK[cur] ?? "glute-bridge";
    e = byId(cur)!;
  }
  if (p.experience === "new" && cur === "push-up") cur = "knee-push-up";
  if (p.pushups === "0" && (cur === "push-up" || cur === "knee-push-up")) cur = "wall-push-up";
  return cur;
}

export function buildPlan(p: Profile, overrides: Record<string, string[]> = {}): PlanDay[] {
  const freq = Math.min(7, Math.max(1, p.frequency));
  const days = PATTERNS[freq];
  const rot = ROTATION[freq];
  return Array.from({ length: 7 }, (_, dow) => {
    const id = `d${dow}`;
    const idx = days.indexOf(dow);
    const status: DayStatus = idx < 0 ? "rest" : dow < TODAY_DOW ? "done" : dow === TODAY_DOW ? "today" : "upcoming";
    if (idx < 0)
      return { id, dow, kind: "rest", title: { th: "วันพัก", en: "Rest" }, focus: [], minutes: 0, exercises: [], status: "rest" } as PlanDay;
    const key = rot[idx];
    if (key === "mobility")
      return {
        id,
        dow,
        kind: "mobility",
        title: { th: "ยืดเหยียด · ไม่บังคับ", en: "Mobility · optional" },
        focus: ["core"],
        minutes: 15,
        exercises: overrides[id] ?? ["glute-bridge", "dead-bug"],
        status,
      } as PlanDay;
    const tpl = TEMPLATES[key];
    const ids = overrides[id] ?? Array.from(new Set(tpl.ids.map((x) => resolve(x, p))));
    return { id, dow, kind: "workout", title: tpl.title, focus: tpl.focus, minutes: 8 + ids.length * 5, exercises: ids, status };
  });
}

export function orderDays(days: PlanDay[], weekStart: "mon" | "sun") {
  return weekStart === "sun" ? [days[6], ...days.slice(0, 6)] : days;
}

export function todayDay(days: PlanDay[]) {
  return days[TODAY_DOW];
}

export function nextWorkout(days: PlanDay[]) {
  return days.find((d) => d.dow > TODAY_DOW && d.kind === "workout");
}

export function alternativesFor(id: string, p: Profile) {
  const e = byId(id);
  if (!e) return [];
  return EXERCISES.filter((x) => x.id !== id && available(x, p.equipment) && x.group.some((g) => e.group.includes(g))).slice(0, 4);
}

/** Human-readable reasons shown in "Why this plan". */
export function planReasons(p: Profile): L[] {
  const goal: Record<Profile["goal"], L> = {
    lose: { th: "เป้าหมาย: ลดน้ำหนัก — เน้นเคลื่อนไหวสม่ำเสมอ", en: "Goal: lose weight — steady, regular movement" },
    build: { th: "เป้าหมาย: เพิ่มกล้ามเนื้อ — 3 เซ็ต 8–12 ครั้ง", en: "Goal: build muscle — 3 sets of 8–12 reps" },
    maintain: { th: "เป้าหมาย: รักษาความฟิต — สมดุลทั้งตัว", en: "Goal: maintain fitness — balanced full body" },
  };
  const r: L[] = [
    { th: `${p.frequency} วันต่อสัปดาห์ ตามตารางของคุณ`, en: `${p.frequency} days a week to fit your schedule` },
    goal[p.goal],
    { th: "เลือกเฉพาะท่าที่ใช้อุปกรณ์ที่คุณมี", en: "Only moves that use your equipment" },
  ];
  if (p.experience === "new") r.push({ th: "ปริมาณสำหรับมือใหม่ และมีวันพักระหว่างวันฝึก", en: "Beginner volume with rest days in between" });
  if (p.limitations.some((l) => l in LIMIT_SWAP))
    r.push({ th: "สลับบางท่าตามข้อจำกัดที่คุณแจ้งไว้", en: "Some moves swapped based on the limitations you shared" });
  return r;
}
