/**
 * MOCK exercise library for the design prototype.
 * Instructions, cues and sample sets/reps are general placeholder content
 * written for layout review. They MUST be replaced/verified against credible,
 * attributed sources before production (CLAUDE.md → Research and evidence).
 * Tutorial links and attributions are intentionally "pending verification".
 */
import type { EquipmentId } from "@/components/art";
import type { Muscle, Pose, Prop } from "@/components/pose";
import type { L } from "@/lib/i18n";

export type MuscleGroup = "chest" | "back" | "shoulders" | "arms" | "core" | "glutes" | "legs";

export type Exercise = {
  id: string;
  name: L;
  group: MuscleGroup[];
  primary: Muscle[];
  secondary: Muscle[];
  equipment: EquipmentId[];
  level: 1 | 2 | 3;
  sets: number;
  reps: number | null; // null = timed hold
  holdSec?: number;
  perSide?: boolean;
  restSec: number;
  /** flow-exercise-dataset frame id (CC0, see public/art/flow/NOTICE.md); absent → our SVG figure */
  flow?: string;
  start: Pose;
  end: Pose;
  prop?: Prop;
  cue: L;
  steps: L[];
  mistakes: L[];
  safety: L;
  easier: L;
  harder: L;
};

export const MUSCLE_LABEL: Record<Muscle, L> = {
  chest: { th: "อก", en: "Chest" },
  back: { th: "หลังส่วนกลาง", en: "Mid back" },
  lats: { th: "ปีกหลัง", en: "Lats" },
  core: { th: "แกนกลางลำตัว", en: "Core" },
  lowerback: { th: "หลังส่วนล่าง", en: "Lower back" },
  shoulders: { th: "ไหล่", en: "Shoulders" },
  biceps: { th: "ต้นแขนด้านหน้า", en: "Biceps" },
  triceps: { th: "ต้นแขนด้านหลัง", en: "Triceps" },
  forearms: { th: "แขนท่อนล่าง", en: "Forearms" },
  quads: { th: "ต้นขาด้านหน้า", en: "Quadriceps" },
  hamstrings: { th: "ต้นขาด้านหลัง", en: "Hamstrings" },
  glutes: { th: "ก้น", en: "Glutes" },
  adductors: { th: "ต้นขาด้านใน", en: "Adductors" },
  calves: { th: "น่อง", en: "Calves" },
  traps: { th: "บ่า", en: "Traps" },
};

export const GROUP_LABEL: Record<MuscleGroup, L> = {
  chest: { th: "อก", en: "Chest" },
  back: { th: "หลัง", en: "Back" },
  shoulders: { th: "ไหล่", en: "Shoulders" },
  arms: { th: "แขน", en: "Arms" },
  core: { th: "แกนกลาง", en: "Core" },
  glutes: { th: "ก้น", en: "Glutes" },
  legs: { th: "ขา", en: "Legs" },
};

export const EQUIPMENT_LABEL: Record<EquipmentId, L> = {
  bodyweight: { th: "น้ำหนักตัว", en: "Bodyweight" },
  dumbbells: { th: "ดัมเบล", en: "Dumbbells" },
  bands: { th: "ยางยืด", en: "Resistance bands" },
  bench: { th: "ม้านั่ง", en: "Bench" },
  mat: { th: "เสื่อโยคะ", en: "Yoga mat" },
  kettlebell: { th: "เคตเทิลเบล", en: "Kettlebell" },
  barbell: { th: "บาร์เบล", en: "Barbell" },
  machine: { th: "เครื่องในยิม", en: "Gym machines" },
  pullupbar: { th: "บาร์โหน", en: "Pull-up bar" },
};

export const LEVEL_LABEL: Record<1 | 2 | 3, L> = {
  1: { th: "เริ่มต้น", en: "Beginner" },
  2: { th: "เริ่มต้น+", en: "Beginner+" },
  3: { th: "กลาง", en: "Intermediate" },
};

/* ---------- reusable pose fragments ---------- */
const standLegs = {
  nearLeg: { a: [101, 113] as [number, number], b: [100, 146] as [number, number], c: [112, 148] as [number, number] },
  farLeg: { a: [98, 113] as [number, number], b: [97, 146] as [number, number], c: [108, 148] as [number, number] },
};
const standTorso = { head: [102, 24] as [number, number], neck: [100, 38] as [number, number], hip: [100, 80] as [number, number] };
const armsDown = {
  nearArm: { a: [102, 62] as [number, number], b: [104, 86] as [number, number] },
  farArm: { a: [99, 62] as [number, number], b: [100, 86] as [number, number] },
};

const S = (p: Omit<Pose, "hold"> & { hold?: Pose["hold"] }): Pose => p;

export const EXERCISES: Exercise[] = [
  {
    id: "goblet-squat",
    flow: "1760",
    name: { th: "สควอทถือดัมเบล (Goblet Squat)", en: "Goblet Squat" },
    group: ["legs", "glutes"],
    primary: ["quads", "glutes"],
    secondary: ["adductors", "core"],
    equipment: ["dumbbells"],
    level: 1,
    sets: 3,
    reps: 10,
    restSec: 60,
    start: S({ ...standTorso, ...standLegs, nearArm: { a: [110, 60], b: [114, 46] }, farArm: { a: [107, 60], b: [112, 46] }, hold: "chest" }),
    end: S({
      head: [108, 58],
      neck: [102, 72],
      hip: [80, 108],
      nearArm: { a: [114, 94], b: [118, 80] },
      farArm: { a: [111, 94], b: [116, 80] },
      nearLeg: { a: [112, 108], b: [100, 146], c: [112, 148] },
      farLeg: { a: [108, 109], b: [97, 146], c: [108, 148] },
      hold: "chest",
    }),
    cue: { th: "อกตั้ง ศอกชี้ลง ดันพื้นออกไปตอนลุก", en: "Chest up, elbows down, push the floor away" },
    steps: [
      { th: "ยืนเท้ากว้างประมาณช่วงไหล่ ปลายเท้าแบะออกเล็กน้อย ถือดัมเบลแนบอก", en: "Stand feet about shoulder-width, toes slightly out, dumbbell held at your chest." },
      { th: "หายใจเข้า ดันสะโพกไปด้านหลังและย่อลง ให้เข่าชี้ไปทางเดียวกับปลายเท้า", en: "Breathe in, send hips back and down, knees tracking over your toes." },
      { th: "ลงเท่าที่ทำได้โดยหลังยังตรงและส้นเท้าไม่ยก", en: "Go as low as you can while your back stays neutral and heels stay down." },
      { th: "ดันพื้นเพื่อลุกขึ้นกลับท่าเริ่มต้น หายใจออก", en: "Push through the floor to stand back up, breathing out." },
    ],
    mistakes: [
      { th: "เข่าหุบเข้าด้านใน", en: "Knees caving inward" },
      { th: "ส้นเท้ายกจากพื้น", en: "Heels lifting" },
      { th: "หลังงอเมื่อย่อลง", en: "Back rounding at the bottom" },
    ],
    safety: { th: "เคลื่อนไหวในช่วงที่ไม่เจ็บ หากรู้สึกเจ็บแปลบให้หยุดทันที", en: "Move within a pain-free range. Stop if you feel sharp pain." },
    easier: { th: "นั่งลงเก้าอี้แล้วลุกขึ้น (Box squat)", en: "Box squat to a chair" },
    harder: { th: "ค้างด้านล่าง 2 วินาที", en: "Pause 2 seconds at the bottom" },
  },
  {
    id: "bodyweight-squat",
    name: { th: "สควอทน้ำหนักตัว", en: "Bodyweight Squat" },
    group: ["legs", "glutes"],
    primary: ["quads", "glutes"],
    secondary: ["adductors", "core"],
    equipment: ["bodyweight"],
    level: 1,
    sets: 3,
    reps: 12,
    restSec: 45,
    start: S({ ...standTorso, ...standLegs, ...armsDown }),
    end: S({
      head: [108, 58],
      neck: [102, 72],
      hip: [80, 108],
      nearArm: { a: [124, 80], b: [146, 78] },
      farArm: { a: [121, 80], b: [143, 78] },
      nearLeg: { a: [112, 108], b: [100, 146], c: [112, 148] },
      farLeg: { a: [108, 109], b: [97, 146], c: [108, 148] },
    }),
    cue: { th: "นั่งลงเหมือนจะนั่งเก้าอี้ด้านหลัง", en: "Sit back like there's a chair behind you" },
    steps: [
      { th: "ยืนเท้ากว้างช่วงไหล่ แขนแนบลำตัว", en: "Stand feet shoulder-width, arms by your sides." },
      { th: "ดันสะโพกไปด้านหลัง ย่อเข่า ยกแขนไปด้านหน้าเพื่อช่วยทรงตัว", en: "Hips back, bend knees, reach arms forward for balance." },
      { th: "ลงจนต้นขาเกือบขนานพื้น หรือเท่าที่ทำได้สบาย", en: "Lower until thighs are near parallel, or as far as is comfortable." },
      { th: "ดันส้นเท้าลุกขึ้น", en: "Drive through your heels to stand." },
    ],
    mistakes: [
      { th: "เข่าหุบเข้า", en: "Knees caving in" },
      { th: "โน้มตัวไปข้างหน้ามากเกินไป", en: "Leaning too far forward" },
    ],
    safety: { th: "เริ่มจากช่วงสั้น ๆ แล้วค่อยเพิ่มความลึก", en: "Start with a shorter range and build depth gradually." },
    easier: { th: "จับพนักเก้าอี้ช่วยทรงตัว", en: "Hold a chair back for balance" },
    harder: { th: "ถือดัมเบลแบบ Goblet", en: "Hold a dumbbell goblet-style" },
  },
  {
    id: "push-up",
    flow: "0662",
    name: { th: "วิดพื้น (Push-up)", en: "Push-up" },
    group: ["chest", "arms", "core"],
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "core"],
    equipment: ["bodyweight"],
    level: 2,
    sets: 3,
    reps: 8,
    restSec: 60,
    start: S({
      head: [162, 92],
      neck: [150, 98],
      hip: [100, 116],
      nearArm: { s: [146, 100], a: [147, 124], b: [148, 146] },
      farArm: { s: [144, 99], a: [144, 123], b: [145, 146] },
      nearLeg: { a: [70, 128], b: [40, 140], c: [42, 148] },
      farLeg: { a: [70, 127], b: [40, 139], c: [42, 147] },
    }),
    end: S({
      head: [163, 120],
      neck: [150, 124],
      hip: [100, 130],
      nearArm: { s: [146, 126], a: [126, 126], b: [148, 146] },
      farArm: { s: [144, 125], a: [124, 125], b: [145, 146] },
      nearLeg: { a: [70, 135], b: [40, 140], c: [42, 148] },
      farLeg: { a: [70, 134], b: [40, 139], c: [42, 147] },
    }),
    cue: { th: "ลำตัวตรงเป็นแนวเดียวจากหัวถึงส้นเท้า", en: "One straight line from head to heels" },
    steps: [
      { th: "วางมือกว้างกว่าไหล่เล็กน้อย เหยียดขาไปด้านหลัง", en: "Hands slightly wider than shoulders, legs extended behind you." },
      { th: "เกร็งหน้าท้องให้ลำตัวตรง", en: "Brace your core so your body stays straight." },
      { th: "งอศอกประมาณ 45° ลดอกลงใกล้พื้น", en: "Bend elbows at about 45° and lower your chest toward the floor." },
      { th: "ดันพื้นกลับขึ้นจนแขนเหยียด", en: "Press back up until arms are straight." },
    ],
    mistakes: [
      { th: "สะโพกตก", en: "Hips sagging" },
      { th: "กางศอกออก 90°", en: "Elbows flared to 90°" },
    ],
    safety: { th: "หากปวดข้อมือ ลองกำดัมเบลหรือทำบนที่สูง", en: "If wrists ache, try holding dumbbells or doing it on a raised surface." },
    easier: { th: "วิดพื้นคุกเข่า หรือวิดกับโต๊ะ", en: "Knee push-up or incline push-up on a table" },
    harder: { th: "ลงช้า 3 วินาที", en: "3-second lowering" },
  },
  {
    id: "knee-push-up",
    flow: "3211",
    name: { th: "วิดพื้นคุกเข่า", en: "Knee Push-up" },
    group: ["chest", "arms"],
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "core"],
    equipment: ["bodyweight", "mat"],
    level: 1,
    sets: 3,
    reps: 10,
    restSec: 45,
    prop: "mat",
    start: S({
      head: [158, 88],
      neck: [146, 95],
      hip: [100, 122],
      nearArm: { s: [142, 97], a: [143, 122], b: [144, 146] },
      farArm: { s: [140, 96], a: [140, 121], b: [141, 146] },
      nearLeg: { a: [72, 144], b: [46, 132], c: [40, 128] },
      farLeg: { a: [72, 143], b: [46, 131], c: [40, 127] },
    }),
    end: S({
      head: [160, 118],
      neck: [146, 122],
      hip: [100, 136],
      nearArm: { s: [142, 124], a: [122, 124], b: [144, 146] },
      farArm: { s: [140, 123], a: [120, 123], b: [141, 146] },
      nearLeg: { a: [72, 144], b: [46, 132], c: [40, 128] },
      farLeg: { a: [72, 143], b: [46, 131], c: [40, 127] },
    }),
    cue: { th: "ลำตัวตรงจากหัวถึงเข่า", en: "Straight line from head to knees" },
    steps: [
      { th: "คุกเข่าบนเสื่อ วางมือกว้างกว่าไหล่เล็กน้อย", en: "Kneel on a mat, hands slightly wider than shoulders." },
      { th: "เลื่อนมือไปข้างหน้าจนลำตัวตรงจากหัวถึงเข่า", en: "Walk hands forward until your body is straight from head to knees." },
      { th: "ลดอกลง ศอกประมาณ 45°", en: "Lower your chest with elbows about 45°." },
      { th: "ดันกลับขึ้น", en: "Press back up." },
    ],
    mistakes: [{ th: "ก้นโด่ง", en: "Hips piking up" }],
    safety: { th: "ใช้เสื่อรองเข่าเพื่อความสบาย", en: "Pad your knees with a mat." },
    easier: { th: "วิดกับผนัง", en: "Wall push-up" },
    harder: { th: "วิดพื้นปกติ", en: "Full push-up" },
  },
  {
    id: "plank",
    name: { th: "แพลงก์ (Plank)", en: "Forearm Plank" },
    group: ["core"],
    primary: ["core"],
    secondary: ["shoulders", "glutes"],
    equipment: ["bodyweight", "mat"],
    level: 1,
    sets: 3,
    reps: null,
    holdSec: 30,
    restSec: 45,
    prop: "mat",
    start: S({
      head: [160, 106],
      neck: [148, 112],
      hip: [100, 124],
      nearArm: { s: [144, 114], a: [144, 144], b: [170, 144] },
      farArm: { s: [142, 113], a: [142, 143], b: [166, 143] },
      nearLeg: { a: [68, 132], b: [38, 140], c: [40, 148] },
      farLeg: { a: [68, 131], b: [38, 139], c: [40, 147] },
    }),
    end: S({
      head: [160, 106],
      neck: [148, 112],
      hip: [100, 124],
      nearArm: { s: [144, 114], a: [144, 144], b: [170, 144] },
      farArm: { s: [142, 113], a: [142, 143], b: [166, 143] },
      nearLeg: { a: [68, 132], b: [38, 140], c: [40, 148] },
      farLeg: { a: [68, 131], b: [38, 139], c: [40, 147] },
    }),
    cue: { th: "เกร็งท้อง หายใจปกติ อย่ากลั้นหายใจ", en: "Brace, and keep breathing" },
    steps: [
      { th: "วางศอกใต้ไหล่ แขนท่อนล่างวางบนพื้น", en: "Elbows under shoulders, forearms on the floor." },
      { th: "เหยียดขาไปด้านหลัง ยกตัวให้ตรงจากหัวถึงส้นเท้า", en: "Step legs back and lift into a straight line from head to heels." },
      { th: "ค้างไว้ตามเวลา หายใจสม่ำเสมอ", en: "Hold for the time, breathing steadily." },
    ],
    mistakes: [
      { th: "สะโพกตก", en: "Hips sagging" },
      { th: "ก้นโด่งสูง", en: "Hips too high" },
    ],
    safety: { th: "หยุดพักทันทีถ้าปวดหลังส่วนล่าง", en: "Rest if you feel lower-back discomfort." },
    easier: { th: "แพลงก์คุกเข่า", en: "Kneeling plank" },
    harder: { th: "เพิ่มเวลาทีละ 5 วินาที", en: "Add 5 seconds each session" },
  },
  {
    id: "biceps-curl",
    flow: "0294",
    name: { th: "ดัมเบลเคิร์ล (Biceps Curl)", en: "Dumbbell Biceps Curl" },
    group: ["arms"],
    primary: ["biceps"],
    secondary: ["forearms"],
    equipment: ["dumbbells"],
    level: 1,
    sets: 3,
    reps: 12,
    restSec: 45,
    start: S({ ...standTorso, ...standLegs, ...armsDown, hold: "near" }),
    end: S({
      ...standTorso,
      ...standLegs,
      nearArm: { a: [102, 62], b: [114, 42] },
      farArm: { a: [99, 62], b: [111, 42] },
      hold: "near",
    }),
    cue: { th: "ศอกแนบลำตัว ไม่เหวี่ยง", en: "Elbows pinned to your sides — no swinging" },
    steps: [
      { th: "ยืนตรง ถือดัมเบลสองข้าง ฝ่ามือหันไปด้านหน้า", en: "Stand tall, a dumbbell in each hand, palms facing forward." },
      { th: "งอศอกยกดัมเบลขึ้นมาระดับไหล่ ศอกอยู่กับที่", en: "Curl the weights up toward your shoulders, elbows staying put." },
      { th: "ค่อย ๆ ลดลงจนแขนเหยียด", en: "Lower slowly until arms are straight." },
    ],
    mistakes: [
      { th: "เอนตัวไปด้านหลังเพื่อเหวี่ยง", en: "Leaning back to swing the weight" },
      { th: "ศอกเลื่อนไปข้างหน้า", en: "Elbows drifting forward" },
    ],
    safety: { th: "เลือกน้ำหนักที่ควบคุมได้ตลอดการเคลื่อนไหว", en: "Choose a weight you can control the whole way." },
    easier: { th: "ใช้ยางยืดแทนดัมเบล", en: "Use a resistance band" },
    harder: { th: "ลงช้า 3 วินาที", en: "3-second lowering" },
  },
  {
    id: "romanian-deadlift",
    flow: "1459",
    name: { th: "โรมาเนียนเดดลิฟต์ดัมเบล", en: "Dumbbell Romanian Deadlift" },
    group: ["legs", "glutes", "back"],
    primary: ["hamstrings", "glutes"],
    secondary: ["lowerback"],
    equipment: ["dumbbells"],
    level: 2,
    sets: 3,
    reps: 10,
    restSec: 75,
    start: S({ ...standTorso, ...standLegs, nearArm: { a: [104, 62], b: [106, 84] }, farArm: { a: [101, 62], b: [103, 84] }, hold: "near" }),
    end: S({
      head: [134, 54],
      neck: [122, 62],
      hip: [84, 82],
      nearArm: { s: [118, 64], a: [119, 88], b: [120, 112] },
      farArm: { s: [116, 63], a: [117, 87], b: [118, 111] },
      nearLeg: { a: [97, 113], b: [100, 146], c: [112, 148] },
      farLeg: { a: [94, 113], b: [97, 146], c: [108, 148] },
      hold: "near",
    }),
    cue: { th: "ดันสะโพกไปด้านหลัง ดัมเบลชิดขา", en: "Push your hips back, keep the weights close" },
    steps: [
      { th: "ยืนเท้ากว้างช่วงสะโพก ถือดัมเบลไว้หน้าต้นขา", en: "Stand hip-width, dumbbells in front of your thighs." },
      { th: "งอเข่าเล็กน้อย พับสะโพกไปด้านหลัง หลังตรง", en: "Soften the knees and hinge your hips back with a flat back." },
      { th: "ลดดัมเบลลงตามแนวขาจนรู้สึกตึงต้นขาด้านหลัง", en: "Slide the weights down your legs until you feel a hamstring stretch." },
      { th: "บีบก้นดันสะโพกกลับมายืนตรง", en: "Squeeze your glutes to drive the hips forward and stand." },
    ],
    mistakes: [
      { th: "หลังงอ", en: "Rounding the back" },
      { th: "ย่อเข่ามากเหมือนสควอท", en: "Squatting instead of hinging" },
    ],
    safety: { th: "เริ่มจากน้ำหนักเบา ฝึกการพับสะโพกให้คล่องก่อน", en: "Start light and practise the hip hinge first." },
    easier: { th: "พับสะโพกโดยไม่ใช้น้ำหนัก", en: "Hip hinge with no weight" },
    harder: { th: "ทำขาเดียว", en: "Single-leg version" },
  },
  {
    id: "floor-press",
    name: { th: "ดัมเบลฟลอร์เพรส", en: "Dumbbell Floor Press" },
    group: ["chest", "arms"],
    primary: ["chest", "triceps"],
    secondary: ["shoulders"],
    equipment: ["dumbbells", "mat"],
    level: 1,
    sets: 3,
    reps: 10,
    restSec: 60,
    prop: "mat",
    start: S({
      head: [150, 136],
      neck: [136, 139],
      hip: [88, 140],
      nearArm: { s: [130, 139], a: [112, 142], b: [112, 118] },
      farArm: { s: [128, 138], a: [110, 141], b: [110, 117] },
      nearLeg: { a: [64, 112], b: [44, 142], c: [36, 146] },
      farLeg: { a: [62, 111], b: [42, 141], c: [34, 145] },
      hold: "near",
    }),
    end: S({
      head: [150, 136],
      neck: [136, 139],
      hip: [88, 140],
      nearArm: { s: [130, 139], a: [130, 116], b: [130, 93] },
      farArm: { s: [128, 138], a: [128, 115], b: [128, 92] },
      nearLeg: { a: [64, 112], b: [44, 142], c: [36, 146] },
      farLeg: { a: [62, 111], b: [42, 141], c: [34, 145] },
      hold: "near",
    }),
    cue: { th: "ศอกทำมุมประมาณ 45° กับลำตัว", en: "Elbows about 45° from your body" },
    steps: [
      { th: "นอนหงายชันเข่า ถือดัมเบลเหนืออก ต้นแขนวางบนพื้น", en: "Lie on your back, knees bent, dumbbells over your chest, upper arms on the floor." },
      { th: "ดันดัมเบลขึ้นจนแขนเกือบเหยียดตรง", en: "Press the weights up until arms are nearly straight." },
      { th: "ค่อย ๆ ลดลงจนต้นแขนแตะพื้นเบา ๆ", en: "Lower slowly until upper arms lightly touch the floor." },
    ],
    mistakes: [{ th: "กางศอก 90°", en: "Elbows flared to 90°" }],
    safety: { th: "พื้นช่วยจำกัดช่วงการเคลื่อนไหว เหมาะกับผู้เริ่มต้น", en: "The floor limits range of motion, which suits beginners." },
    easier: { th: "ใช้ดัมเบลเบาลง", en: "Lighter dumbbells" },
    harder: { th: "ค้างด้านบน 1 วินาที", en: "1-second pause at the top" },
  },
  {
    id: "one-arm-row",
    flow: "0292",
    name: { th: "ดัมเบลโรว์แขนเดียว", en: "One-Arm Dumbbell Row" },
    group: ["back", "arms"],
    primary: ["lats", "back"],
    secondary: ["biceps", "shoulders"],
    equipment: ["dumbbells", "bench"],
    level: 1,
    sets: 3,
    reps: 10,
    perSide: true,
    restSec: 60,
    prop: "bench-flat",
    start: S({
      head: [146, 78],
      neck: [134, 82],
      hip: [88, 86],
      nearArm: { s: [128, 84], a: [128, 108], b: [128, 130] },
      farArm: { s: [126, 83], a: [128, 97], b: [130, 110] },
      nearLeg: { a: [78, 118], b: [72, 146], c: [82, 148] },
      farLeg: { a: [90, 110], b: [62, 110], c: [56, 106] },
      hold: "near",
    }),
    end: S({
      head: [146, 78],
      neck: [134, 82],
      hip: [88, 86],
      nearArm: { s: [128, 84], a: [110, 74], b: [114, 96] },
      farArm: { s: [126, 83], a: [128, 97], b: [130, 110] },
      nearLeg: { a: [78, 118], b: [72, 146], c: [82, 148] },
      farLeg: { a: [90, 110], b: [62, 110], c: [56, 106] },
      hold: "near",
    }),
    cue: { th: "ดึงศอกไปทางสะโพก", en: "Pull your elbow toward your hip" },
    steps: [
      { th: "วางมือและเข่าข้างหนึ่งบนม้านั่ง หลังตรงขนานพื้น", en: "One hand and knee on the bench, back flat and roughly parallel to the floor." },
      { th: "ปล่อยแขนอีกข้างถือดัมเบลห้อยลง", en: "Let the other arm hang with the dumbbell." },
      { th: "ดึงศอกขึ้นไปทางสะโพก บีบสะบัก", en: "Pull your elbow up toward your hip, squeezing the shoulder blade." },
      { th: "ลดลงช้า ๆ แล้วทำอีกข้าง", en: "Lower with control, then switch sides." },
    ],
    mistakes: [
      { th: "บิดลำตัว", en: "Twisting the torso" },
      { th: "ยักไหล่", en: "Shrugging" },
    ],
    safety: { th: "ไม่มีม้านั่ง ใช้เก้าอี้ที่มั่นคงแทนได้", en: "No bench? A sturdy chair works." },
    easier: { th: "ใช้ยางยืดดึงแทน", en: "Band row" },
    harder: { th: "ค้างด้านบน 1 วินาที", en: "1-second hold at the top" },
  },
  {
    id: "shoulder-press",
    flow: "0405",
    name: { th: "ดัมเบลชอลเดอร์เพรสแบบนั่ง", en: "Seated Dumbbell Shoulder Press" },
    group: ["shoulders", "arms"],
    primary: ["shoulders"],
    secondary: ["triceps", "traps"],
    equipment: ["dumbbells", "bench"],
    level: 1,
    sets: 3,
    reps: 10,
    restSec: 60,
    prop: "box",
    start: S({
      head: [100, 52],
      neck: [98, 64],
      hip: [98, 106],
      nearArm: { s: [99, 68], a: [108, 84], b: [108, 64] },
      farArm: { s: [97, 67], a: [105, 83], b: [105, 63] },
      nearLeg: { a: [128, 106], b: [128, 144], c: [138, 148] },
      farLeg: { a: [125, 106], b: [125, 144], c: [135, 148] },
      hold: "near",
    }),
    end: S({
      head: [100, 52],
      neck: [98, 64],
      hip: [98, 106],
      nearArm: { s: [99, 68], a: [104, 46], b: [104, 24] },
      farArm: { s: [97, 67], a: [101, 45], b: [101, 23] },
      nearLeg: { a: [128, 106], b: [128, 144], c: [138, 148] },
      farLeg: { a: [125, 106], b: [125, 144], c: [135, 148] },
      hold: "near",
    }),
    cue: { th: "เก็บซี่โครง อย่าแอ่นหลัง", en: "Keep your ribs down" },
    steps: [
      { th: "นั่งหลังตรง ถือดัมเบลระดับไหล่ ฝ่ามือหันไปด้านหน้า", en: "Sit tall, dumbbells at shoulder height, palms forward." },
      { th: "ดันดัมเบลขึ้นเหนือศีรษะ", en: "Press the weights overhead." },
      { th: "ลดลงช้า ๆ กลับระดับไหล่", en: "Lower slowly back to shoulder height." },
    ],
    mistakes: [{ th: "แอ่นหลังส่วนล่าง", en: "Arching the lower back" }],
    safety: { th: "หากยกแขนเหนือศีรษะแล้วเจ็บ ให้เลือกท่าอื่นแทน", en: "If overhead pressing is painful, choose another movement." },
    easier: { th: "ทำทีละข้าง", en: "One arm at a time" },
    harder: { th: "ยืนทำ", en: "Standing press" },
  },
  {
    id: "lateral-raise",
    flow: "0334",
    name: { th: "ดัมเบลยกข้าง (Lateral Raise)", en: "Dumbbell Lateral Raise" },
    group: ["shoulders"],
    primary: ["shoulders"],
    secondary: ["traps"],
    equipment: ["dumbbells"],
    level: 1,
    sets: 3,
    reps: 12,
    restSec: 45,
    start: S({
      head: [100, 24],
      neck: [100, 38],
      hip: [100, 80],
      nearArm: { s: [112, 42], a: [116, 64], b: [118, 86] },
      farArm: { s: [88, 42], a: [84, 64], b: [82, 86] },
      nearLeg: { s: [106, 80], a: [108, 113], b: [108, 146], c: [113, 148] },
      farLeg: { s: [94, 80], a: [92, 113], b: [92, 146], c: [87, 148] },
      hold: "near",
    }),
    end: S({
      head: [100, 24],
      neck: [100, 38],
      hip: [100, 80],
      nearArm: { s: [112, 42], a: [133, 46], b: [154, 46] },
      farArm: { s: [88, 42], a: [67, 46], b: [46, 46] },
      nearLeg: { s: [106, 80], a: [108, 113], b: [108, 146], c: [113, 148] },
      farLeg: { s: [94, 80], a: [92, 113], b: [92, 146], c: [87, 148] },
      hold: "near",
    }),
    cue: { th: "ยกถึงระดับไหล่พอ ไม่ยักไหล่", en: "Stop at shoulder height — no shrugging" },
    steps: [
      { th: "ยืนตรง ถือดัมเบลเบา ๆ ข้างลำตัว ศอกงอเล็กน้อย", en: "Stand tall, light dumbbells at your sides, slight bend in the elbows." },
      { th: "ยกแขนออกด้านข้างจนถึงระดับไหล่", en: "Raise your arms out to the sides up to shoulder height." },
      { th: "ค่อย ๆ ลดลง", en: "Lower slowly." },
    ],
    mistakes: [
      { th: "ยกสูงเกินไหล่", en: "Lifting above shoulder height" },
      { th: "ใช้ดัมเบลหนักเกินไป", en: "Going too heavy" },
    ],
    safety: { th: "ใช้น้ำหนักเบา เน้นการควบคุม", en: "Keep it light and controlled." },
    easier: { th: "ยกทีละข้าง", en: "One arm at a time" },
    harder: { th: "ค้างด้านบน 1 วินาที", en: "1-second hold at the top" },
  },
  {
    id: "reverse-lunge",
    flow: "0381",
    name: { th: "รีเวิร์สลันจ์ถือดัมเบล", en: "Dumbbell Reverse Lunge" },
    group: ["legs", "glutes"],
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "adductors", "calves"],
    equipment: ["dumbbells"],
    level: 2,
    sets: 3,
    reps: 8,
    perSide: true,
    restSec: 60,
    start: S({ ...standTorso, ...standLegs, ...armsDown, hold: "near" }),
    end: S({
      head: [98, 50],
      neck: [96, 64],
      hip: [96, 104],
      nearArm: { a: [97, 88], b: [98, 110] },
      farArm: { a: [94, 88], b: [95, 110] },
      nearLeg: { a: [122, 106], b: [122, 146], c: [133, 148] },
      farLeg: { a: [86, 138], b: [60, 140], c: [54, 148] },
      hold: "near",
    }),
    cue: { th: "ก้าวถอยหลัง แล้วลดตัวลงตรง ๆ", en: "Step back, then lower straight down" },
    steps: [
      { th: "ยืนตรง ถือดัมเบลข้างลำตัว", en: "Stand tall, dumbbells at your sides." },
      { th: "ก้าวขาหนึ่งถอยหลังยาว ๆ", en: "Take a long step back with one leg." },
      { th: "ย่อเข่าทั้งสองลงจนเข่าหลังเกือบแตะพื้น", en: "Bend both knees until the back knee hovers above the floor." },
      { th: "ดันส้นเท้าหน้ากลับมายืน แล้วสลับข้าง", en: "Push through the front heel to return, then switch legs." },
    ],
    mistakes: [
      { th: "เข่าหน้าหุบเข้า", en: "Front knee collapsing inward" },
      { th: "เข่าหลังกระแทกพื้น", en: "Back knee slamming the floor" },
    ],
    safety: { th: "จับผนังหรือเก้าอี้ช่วยทรงตัวได้", en: "Hold a wall or chair for balance if needed." },
    easier: { th: "ไม่ใช้ดัมเบล", en: "No dumbbells" },
    harder: { th: "ลงช้า 3 วินาที", en: "3-second lowering" },
  },
  {
    id: "glute-bridge",
    flow: "3013",
    name: { th: "กลูทบริดจ์ (Glute Bridge)", en: "Glute Bridge" },
    group: ["glutes", "legs", "core"],
    primary: ["glutes"],
    secondary: ["hamstrings", "core"],
    equipment: ["bodyweight", "mat"],
    level: 1,
    sets: 3,
    reps: 12,
    restSec: 45,
    prop: "mat",
    start: S({
      head: [162, 136],
      neck: [148, 139],
      hip: [100, 140],
      nearArm: { s: [142, 139], a: [124, 143], b: [106, 144] },
      farArm: { s: [140, 138], a: [122, 142], b: [104, 143] },
      nearLeg: { a: [76, 114], b: [60, 142], c: [52, 146] },
      farLeg: { a: [74, 113], b: [58, 141], c: [50, 145] },
    }),
    end: S({
      head: [162, 136],
      neck: [148, 139],
      hip: [102, 112],
      nearArm: { s: [142, 139], a: [124, 143], b: [106, 144] },
      farArm: { s: [140, 138], a: [122, 142], b: [104, 143] },
      nearLeg: { a: [74, 106], b: [60, 142], c: [52, 146] },
      farLeg: { a: [72, 105], b: [58, 141], c: [50, 145] },
    }),
    cue: { th: "บีบก้นค้างด้านบน 1 วินาที", en: "Squeeze your glutes for 1 second at the top" },
    steps: [
      { th: "นอนหงายชันเข่า เท้าวางราบห่างกันช่วงสะโพก", en: "Lie on your back, knees bent, feet flat and hip-width apart." },
      { th: "ดันส้นเท้า ยกสะโพกขึ้นจนลำตัวตรงจากไหล่ถึงเข่า", en: "Press through your heels and lift your hips until shoulders, hips and knees line up." },
      { th: "ลดสะโพกลงช้า ๆ", en: "Lower your hips slowly." },
    ],
    mistakes: [{ th: "แอ่นหลังแทนการใช้ก้น", en: "Arching the back instead of using the glutes" }],
    safety: { th: "เหมาะเป็นทางเลือกเมื่อสควอทหรือลันจ์ทำให้ไม่สบายเข่า", en: "A useful option when squats or lunges feel uncomfortable on the knees." },
    easier: { th: "ลดช่วงการยก", en: "Smaller range" },
    harder: { th: "ทำขาเดียว", en: "Single-leg bridge" },
  },
];

export const byId = (id: string) => EXERCISES.find((e) => e.id === id);

const MUSCLE_TO_GROUP: Record<Muscle, MuscleGroup> = {
  chest: "chest", back: "back", lats: "back", lowerback: "back", traps: "back", core: "core", shoulders: "shoulders",
  biceps: "arms", triceps: "arms", forearms: "arms", quads: "legs", hamstrings: "legs", adductors: "legs", calves: "legs", glutes: "glutes",
};
/** Body-map groups for an exercise (primary wins over secondary). */
export function groupsFor(e: Exercise) {
  const primary = Array.from(new Set(e.primary.map((m) => MUSCLE_TO_GROUP[m])));
  const secondary = Array.from(new Set(e.secondary.map((m) => MUSCLE_TO_GROUP[m]))).filter((g) => !primary.includes(g));
  return { primary, secondary };
}

export function repsLabel(e: Exercise, t: (th: string, en: string) => string) {
  if (e.reps === null) return t(`${e.holdSec} วินาที`, `${e.holdSec}s hold`);
  return e.perSide ? t(`${e.reps} ครั้ง/ข้าง`, `${e.reps} each side`) : t(`${e.reps} ครั้ง`, `${e.reps} reps`);
}
