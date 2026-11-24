/**
 * MOCK exercise library for the design prototype.
 * Instructions, cues and sample sets/reps are general placeholder content
 * written for layout review. They MUST be replaced/verified against credible,
 * attributed sources before production (CLAUDE.md → Research and evidence).
 * Tutorial links and attributions are intentionally "pending verification".
 */
import type { EquipmentId } from "@/components/art";
import type { L } from "@/lib/i18n";
import { MORE_EXERCISES } from "./exercises-more.ts";

export type Muscle =
  | "chest"
  | "back"
  | "lats"
  | "core"
  | "lowerback"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "adductors"
  | "calves"
  | "traps";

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
  /** flow-exercise-dataset frame id (CC0, AI-generated, pending form review — see public/art/flow/NOTICE.md) */
  flow: string;
  cue: L;
  steps: L[];
  mistakes: L[];
  safety: L;
  easier: L;
  harder: L;
  /** catalog metadata (database); mock data leaves these unset = pending */
  source?: string | null;
  reviewStatus?: "pending" | "approved";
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
  bodyweight: { th: "ไม่มีอุปกรณ์", en: "No equipment" },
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
  // plain difficulty words (owner, 2026-11-24): "เริ่มต้น+" was unclear
  1: { th: "ง่าย", en: "Easy" },
  2: { th: "ปานกลาง", en: "Moderate" },
  3: { th: "ท้าทาย", en: "Challenging" },
};

const BASE_EXERCISES: Exercise[] = [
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
  {
    id: "dead-bug",
    flow: "0276",
    name: { th: "เดดบัก (Dead Bug)", en: "Dead Bug" },
    group: ["core"],
    primary: ["core"],
    secondary: ["lowerback"],
    equipment: ["bodyweight", "mat"],
    level: 1,
    sets: 3,
    reps: 8,
    perSide: true,
    restSec: 45,
    cue: { th: "กดหลังส่วนล่างแนบพื้นตลอด", en: "Keep your lower back pressed to the floor" },
    steps: [
      { th: "นอนหงาย ยกแขนชี้เพดาน งอเข่า 90° ยกขาขึ้น", en: "Lie on your back, arms to the ceiling, knees bent at 90° and lifted." },
      { th: "เกร็งท้อง กดหลังส่วนล่างแนบพื้น", en: "Brace your core and press your lower back into the floor." },
      { th: "ยืดแขนข้างหนึ่งไปเหนือศีรษะพร้อมเหยียดขาข้างตรงข้ามช้า ๆ", en: "Slowly reach one arm overhead while extending the opposite leg." },
      { th: "กลับท่าเดิม แล้วสลับข้าง", en: "Return to the start, then switch sides." },
    ],
    mistakes: [
      { th: "หลังแอ่นขึ้นจากพื้น", en: "Lower back arching off the floor" },
      { th: "ทำเร็วเกินไป", en: "Moving too fast" },
    ],
    safety: { th: "เหยียดเท่าที่ยังคุมหลังให้แนบพื้นได้", en: "Only extend as far as you can keep your back flat." },
    easier: { th: "ขยับเฉพาะขา แขนอยู่กับที่", en: "Move the legs only" },
    harder: { th: "ค้างปลายสุด 2 วินาที", en: "Pause 2 seconds at full reach" },
  },
  {
    id: "wall-push-up",
    flow: "0659",
    name: { th: "วิดพื้นกับผนัง (Wall Push-up)", en: "Wall Push-up" },
    group: ["chest", "arms"],
    primary: ["chest", "triceps"],
    secondary: ["shoulders"],
    equipment: ["bodyweight"],
    level: 1,
    sets: 3,
    reps: 12,
    restSec: 45,
    cue: { th: "ลำตัวตรงเหมือนแผ่นไม้", en: "Keep your body straight like a plank of wood" },
    steps: [
      { th: "ยืนห่างผนังประมาณหนึ่งช่วงแขน วางมือบนผนังระดับไหล่", en: "Stand about an arm's length from a wall, hands on the wall at shoulder height." },
      { th: "งอศอกโน้มตัวเข้าหาผนัง ลำตัวตรง", en: "Bend your elbows and lean toward the wall, body straight." },
      { th: "ดันผนังกลับจนแขนเหยียด", en: "Push back until your arms are straight." },
    ],
    mistakes: [{ th: "สะโพกยื่นไปข้างหน้า", en: "Hips sagging forward" }],
    safety: { th: "เหมาะเป็นจุดเริ่มต้นถ้ายังวิดพื้นไม่ได้", en: "A great starting point if you can't do push-ups yet." },
    easier: { th: "ยืนใกล้ผนังขึ้น", en: "Stand closer to the wall" },
    harder: { th: "วิดกับโต๊ะหรือเคาน์เตอร์", en: "Use a table or counter instead" },
  },
];

/** First 12 (stage 1) + 28 added 2026-11-24 so every equipment choice has moves. */
export const EXERCISES: Exercise[] = [...BASE_EXERCISES, ...MORE_EXERCISES];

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
