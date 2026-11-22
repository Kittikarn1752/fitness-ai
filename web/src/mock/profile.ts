import type { EquipmentId } from "@/components/art";
import type { L } from "@/lib/i18n";

export const LIMITATIONS: { id: string; label: L }[] = [
  { id: "knee", label: { th: "เข่า", en: "Knees" } },
  { id: "lowerback", label: { th: "หลังส่วนล่าง", en: "Lower back" } },
  { id: "shoulder", label: { th: "ไหล่", en: "Shoulders" } },
  { id: "wrist", label: { th: "ข้อมือ", en: "Wrists" } },
  { id: "other", label: { th: "อื่น ๆ", en: "Other" } },
];

export const EQUIPMENT_CHOICES: EquipmentId[] = ["bodyweight", "dumbbells", "bands", "mat", "bench", "kettlebell", "pullupbar", "barbell", "machine"];
