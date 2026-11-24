/**
 * Deterministic weekly plan engine (Docs/ARCHITECTURE.md §5).
 * Pure and framework-free: used by the server actions (real mode) and the demo.
 * Safety-relevant choices are rule-based here — the AI never decides them.
 * Rules are a beginner-friendly prototype set and still need review by a qualified person.
 */
import type { EquipmentId } from "@/components/art";
import type { L } from "@/lib/i18n";
import type { Exercise, MuscleGroup } from "@/mock/exercises";

export const ENGINE_VERSION = "v2-2026-11-24"; // v2: slot candidates per equipment (40-move library)

export type DayStatus = "past" | "done" | "today" | "upcoming" | "rest";
export type PlanDay = {
  id: string; // "d0".."d6" (Mon=0)
  dow: number; // 0=Mon … 6=Sun
  kind: "workout" | "mobility" | "rest";
  title: L;
  focus: MuscleGroup[];
  minutes: number;
  exercises: string[];
  status: DayStatus;
  /** true for the user's current weekday (also on rest days) */
  isToday?: boolean;
  edited?: boolean;
};

/** Inputs the engine needs (a subset of the user's profile). */
export type EngineProfile = {
  goal: "lose" | "build" | "maintain";
  experience: "new" | "some" | "regular";
  pushups: "0" | "1-5" | "6-15" | "16+" | "unsure";
  frequency: number;
  equipment: string[];
  limitations: string[];
};

/**
 * Each slot lists candidates in preference order. The first is the original stage-1 move, so plans
 * for people who own dumbbells are unchanged; later ones cover bands, kettlebell, machines, barbell,
 * pull-up bar and no-equipment training. The first candidate that fits equipment, experience level
 * and reported limitations wins; otherwise the original fallback chain applies.
 */
const SQUAT = ["goblet-squat", "leg-press", "band-squat", "barbell-squat", "squat-reach"];
const HINGE = ["romanian-deadlift", "kettlebell-swing", "barbell-rdl", "seated-leg-curl"];
const ROW = ["one-arm-row", "kettlebell-row", "seated-row-machine", "lat-pulldown", "band-seated-row", "barbell-row", "band-assisted-pull-up"];
const PRESS = ["shoulder-press", "kettlebell-press", "band-shoulder-press"];
const LUNGE = ["reverse-lunge", "split-squat"];
const CURL = ["biceps-curl", "band-biceps-curl"];
const RAISE = ["lateral-raise", "plank-shoulder-tap"];

const TEMPLATES: Record<string, { title: L; focus: MuscleGroup[]; ids: (string | string[])[] }> = {
  "full-a": { title: { th: "ทั้งตัว A", en: "Full Body A" }, focus: ["legs", "chest", "back", "core"], ids: [SQUAT, "push-up", ROW, "glute-bridge", "dead-bug"] },
  "full-b": { title: { th: "ทั้งตัว B", en: "Full Body B" }, focus: ["legs", "shoulders", "glutes", "core"], ids: [LUNGE, PRESS, HINGE, "knee-push-up", "dead-bug"] },
  lower: { title: { th: "ร่างกายส่วนล่าง", en: "Lower Body" }, focus: ["legs", "glutes"], ids: [SQUAT, HINGE, LUNGE, "glute-bridge", "dead-bug"] },
  upper: { title: { th: "ร่างกายส่วนบน", en: "Upper Body" }, focus: ["chest", "back", "shoulders", "arms"], ids: ["knee-push-up", ROW, PRESS, CURL, RAISE] },
};

/** Highest exercise level offered per experience (barbell and chin-ups are level 3). */
const MAX_LEVEL: Record<EngineProfile["experience"], number> = { new: 2, some: 3, regular: 3 };

/** Candidates skipped for a reported limitation (illustrative; to be clinically reviewed). */
const LIMIT_AVOID: Record<string, string[]> = {
  knee: ["reverse-lunge", "split-squat", "barbell-squat"],
  lowerback: ["romanian-deadlift", "kettlebell-swing", "barbell-rdl", "barbell-row", "barbell-squat"],
  shoulder: ["shoulder-press", "kettlebell-press", "band-shoulder-press"],
  wrist: [],
  other: [],
};

/** Training days per frequency — rest days sit between sessions where possible. */
const PATTERNS: Record<number, number[]> = {
  1: [2],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 4, 5],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};
/** Beyond 4 sessions the extra days are light mobility days (recovery). */
const ROTATION: Record<number, string[]> = {
  1: ["full-a"],
  2: ["full-a", "full-b"],
  3: ["full-a", "full-b", "full-a"],
  4: ["full-a", "lower", "upper", "full-b"],
  5: ["full-a", "mobility", "lower", "upper", "full-b"],
  6: ["full-a", "mobility", "lower", "upper", "mobility", "full-b"],
  7: ["full-a", "mobility", "lower", "upper", "mobility", "full-b", "mobility"],
};

const FALLBACK: Record<string, string> = {
  "goblet-squat": "glute-bridge",
  "romanian-deadlift": "glute-bridge",
  "reverse-lunge": "glute-bridge",
  "one-arm-row": "knee-push-up",
  "shoulder-press": "wall-push-up",
  "biceps-curl": "dead-bug",
  "lateral-raise": "dead-bug",
};

/** Swap rules driven by reported limitations (illustrative; to be clinically reviewed). */
const LIMIT_SWAP: Record<string, Record<string, string>> = {
  knee: { "reverse-lunge": "glute-bridge" },
  wrist: { "push-up": "wall-push-up", "knee-push-up": "wall-push-up" },
  shoulder: { "shoulder-press": "lateral-raise" },
  lowerback: { "romanian-deadlift": "glute-bridge" },
};

export function available(e: Exercise, equipment: string[]) {
  const have = new Set<string>([...equipment, "bodyweight", "mat"]);
  // a sturdy chair can stand in for a bench
  return e.equipment.every((x: EquipmentId) => have.has(x) || x === "bench");
}

function resolve(id: string, p: EngineProfile, byId: (id: string) => Exercise | undefined): string | null {
  let cur = id;
  for (const l of p.limitations) cur = LIMIT_SWAP[l]?.[cur] ?? cur;
  let e = byId(cur);
  let guard = 0;
  while ((!e || !available(e, p.equipment)) && guard++ < 4) {
    cur = FALLBACK[cur] ?? "glute-bridge";
    e = byId(cur);
  }
  if (!e) return null;
  if (p.experience === "new" && cur === "push-up") cur = "knee-push-up";
  if (p.pushups === "0" && (cur === "push-up" || cur === "knee-push-up")) cur = "wall-push-up";
  return byId(cur) ? cur : null;
}

/** Picks the first candidate that fits; falls back to the original rules for the first candidate. */
function pick(slot: string | string[], p: EngineProfile, byId: (id: string) => Exercise | undefined): string | null {
  const list = typeof slot === "string" ? [slot] : slot;
  if (list.length > 1) {
    const max = MAX_LEVEL[p.experience] ?? 2;
    for (const c of list) {
      if (p.limitations.some((l) => LIMIT_AVOID[l]?.includes(c))) continue;
      const e = byId(c);
      if (e && available(e, p.equipment) && e.level <= max) return resolve(c, p, byId);
    }
  }
  return resolve(list[0], p, byId);
}

/** Builds the 7 days of a week. `todayDow` = 0..6 (Mon=0), or -1 for a future week. */
export function generateWeek(p: EngineProfile, catalog: Exercise[], todayDow: number, overrides: Record<string, string[]> = {}): PlanDay[] {
  const byId = (id: string) => catalog.find((e) => e.id === id);
  const freq = Math.min(7, Math.max(1, Math.round(p.frequency || 1)));
  const days = PATTERNS[freq];
  const rot = ROTATION[freq];
  return Array.from({ length: 7 }, (_, dow) => {
    const id = `d${dow}`;
    const idx = days.indexOf(dow);
    const status: DayStatus = idx < 0 ? "rest" : dow < todayDow ? "past" : dow === todayDow ? "today" : "upcoming";
    const isToday = dow === todayDow;
    if (idx < 0) return { id, dow, kind: "rest", title: { th: "วันพัก", en: "Rest" }, focus: [], minutes: 0, exercises: [], status: "rest", isToday } as PlanDay;
    const key = rot[idx];
    if (key === "mobility") {
      const ids = overrides[id] ?? ["glute-bridge", "dead-bug"].filter((x) => byId(x));
      return { id, dow, kind: "mobility", title: { th: "ยืดเหยียด · ไม่บังคับ", en: "Mobility · optional" }, focus: ["core"], minutes: 15, exercises: ids, status, isToday } as PlanDay;
    }
    const tpl = TEMPLATES[key];
    const ids = overrides[id] ?? Array.from(new Set(tpl.ids.map((x) => pick(x, p, byId)).filter((x): x is string => !!x)));
    return { id, dow, kind: "workout", title: tpl.title, focus: tpl.focus, minutes: 8 + ids.length * 5, exercises: ids, status, isToday } as PlanDay;
  });
}

export function alternativesFor(id: string, p: Pick<EngineProfile, "equipment">, catalog: Exercise[]) {
  const e = catalog.find((x) => x.id === id);
  if (!e) return [];
  return catalog.filter((x) => x.id !== id && available(x, p.equipment) && x.group.some((g) => e.group.includes(g))).slice(0, 4);
}

/** Human-readable reasons shown in "Why this plan". */
export function planReasons(p: EngineProfile): L[] {
  const goal: Record<EngineProfile["goal"], L> = {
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
  if (p.limitations.some((l) => l in LIMIT_SWAP)) r.push({ th: "สลับบางท่าตามข้อจำกัดที่คุณแจ้งไว้", en: "Some moves swapped based on the limitations you shared" });
  return r;
}

/**
 * Local calendar info for a user: which week (by their week-start preference)
 * and which weekday (Mon=0) it is "today" in their IANA timezone.
 */
export function weekInfo(now: Date, timeZone: string, weekStart: "mon" | "sun") {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(now);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  const ymd = `${get("year")}-${get("month")}-${get("day")}`;
  const todayDow = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  const back = weekStart === "mon" ? todayDow : (todayDow + 1) % 7; // days since the week started
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - back);
  return { today: ymd, todayDow, weekStartDate: d.toISOString().slice(0, 10) };
}
