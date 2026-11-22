"use client";

import { useState } from "react";
import { Droplets, Info, Salad } from "lucide-react";
import { Segmented } from "@/components/ui";
import { useT, type L } from "@/lib/i18n";
import { usePrefs, type Goal } from "@/lib/prefs";

/** General, educational food ideas only — no calorie targets, no medical nutrition therapy. */
const IDEAS: Record<Goal, { meal: L; items: L[] }[]> = {
  build: [
    { meal: { th: "มื้อเช้า", en: "Breakfast" }, items: [{ th: "ข้าวต้มไก่ใส่ไข่", en: "Rice porridge with chicken and egg" }, { th: "โยเกิร์ตกับผลไม้และถั่ว", en: "Yogurt with fruit and nuts" }] },
    { meal: { th: "มื้อกลางวัน", en: "Lunch" }, items: [{ th: "ข้าวกะเพราไก่ ไข่ดาว และผักเพิ่ม", en: "Basil chicken rice, fried egg, extra veg" }, { th: "ก๋วยเตี๋ยวน้ำใสลูกชิ้นปลา", en: "Clear noodle soup with fish balls" }] },
    { meal: { th: "หลังออกกำลังกาย", en: "After training" }, items: [{ th: "นมถั่วเหลืองกับกล้วย", en: "Soy milk and a banana" }, { th: "แซนด์วิชทูน่า", en: "Tuna sandwich" }] },
  ],
  lose: [
    { meal: { th: "มื้อเช้า", en: "Breakfast" }, items: [{ th: "ไข่ต้ม ขนมปังโฮลวีต และผลไม้", en: "Boiled eggs, wholegrain toast, fruit" }] },
    { meal: { th: "มื้อกลางวัน", en: "Lunch" }, items: [{ th: "ข้าวกล้องกับปลานึ่งมะนาวและผักลวก", en: "Brown rice, steamed lime fish, blanched veg" }, { th: "ยำวุ้นเส้นกุ้ง (ลดหวาน)", en: "Glass-noodle shrimp salad (less sugar)" }] },
    { meal: { th: "มื้อเย็น", en: "Dinner" }, items: [{ th: "ต้มจืดเต้าหู้หมูสับ", en: "Clear tofu and minced pork soup" }] },
  ],
  maintain: [
    { meal: { th: "มื้อเช้า", en: "Breakfast" }, items: [{ th: "โจ๊กหมูใส่ขิง", en: "Pork congee with ginger" }] },
    { meal: { th: "มื้อกลางวัน", en: "Lunch" }, items: [{ th: "ข้าวผัดผักรวมกับไข่", en: "Vegetable fried rice with egg" }, { th: "ส้มตำไทยกับไก่ย่าง", en: "Papaya salad with grilled chicken" }] },
    { meal: { th: "ของว่าง", en: "Snack" }, items: [{ th: "ผลไม้ตามฤดูกาล", en: "Seasonal fruit" }] },
  ],
};

export default function NutritionPage() {
  const t = useT();
  const { prefs } = usePrefs();
  const [goal, setGoal] = useState<Goal>(prefs.profile.goal);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("ไอเดียอาหาร", "Food ideas")}</h1>
          <p className="mt-1 text-fg-2">{t("แนวทางทั่วไปเพื่อการเรียนรู้ ปรับตามความชอบของคุณได้", "General, educational ideas — adapt them to what you enjoy")}</p>
        </div>
        <Segmented<Goal>
          label={t("เป้าหมาย", "Goal")}
          value={goal}
          onChange={setGoal}
          options={[
            { value: "lose", label: t("ลดน้ำหนัก", "Lose") },
            { value: "build", label: t("เพิ่มกล้าม", "Build") },
            { value: "maintain", label: t("รักษา", "Maintain") },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4" aria-label={t("ไอเดียรายมื้อ", "Meal ideas")}>
          {IDEAS[goal].map((m) => (
            <article key={m.meal.en} className="card p-5">
              <h2 className="font-display text-lg font-semibold">{t.l(m.meal)}</h2>
              <ul className="mt-3 space-y-2">
                {m.items.map((x) => (
                  <li key={x.en} className="flex items-center gap-3">
                    <Salad className="size-5 shrink-0 text-fg-3" aria-hidden />
                    {t.l(x)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <aside className="space-y-4">
          <section className="card p-5" aria-labelledby="plate-h">
            <h2 id="plate-h" className="font-display text-lg font-semibold">{t("จานสมดุล", "A balanced plate")}</h2>
            <div className="mt-4 flex items-center gap-5">
              <svg viewBox="0 0 100 100" className="size-32 shrink-0" role="img" aria-label={t("ครึ่งจานผัก หนึ่งในสี่โปรตีน หนึ่งในสี่แป้ง", "Half vegetables, a quarter protein, a quarter carbs")}>
                <circle cx="50" cy="50" r="48" fill="var(--surface-2)" stroke="var(--line)" />
                <path d="M50 50 L50 4 A46 46 0 0 0 50 96 Z" fill="var(--success)" opacity=".7" />
                <path d="M50 50 L50 4 A46 46 0 0 1 96 50 Z" fill="var(--muscle-1)" opacity=".75" />
                <path d="M50 50 L96 50 A46 46 0 0 1 50 96 Z" fill="var(--warning)" opacity=".7" />
              </svg>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-success" />{t("ผัก ½ จาน", "Vegetables ½")}</li>
                <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-muscle-1" />{t("โปรตีน ¼ จาน", "Protein ¼")}</li>
                <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-warning" />{t("ข้าว/แป้ง ¼ จาน", "Rice/carbs ¼")}</li>
              </ul>
            </div>
          </section>
          <section className="card flex gap-3 p-5">
            <Droplets className="size-6 shrink-0 text-fg-2" aria-hidden />
            <p className="text-fg-2">{t("ดื่มน้ำสม่ำเสมอระหว่างวัน และเพิ่มเมื่ออากาศร้อนหรือเหงื่อออกมาก", "Sip water through the day, and more when it's hot or you sweat a lot.")}</p>
          </section>
          <section className="card flex gap-3 p-5 text-sm text-fg-2">
            <Info className="size-5 shrink-0" aria-hidden />
            <p>
              {t(
                "ข้อมูลนี้เป็นความรู้ทั่วไป ไม่ใช่การรักษา หากมีโรคประจำตัว ตั้งครรภ์ อายุต่ำกว่า 18 ปี หรือกังวลเรื่องการกิน ควรปรึกษานักกำหนดอาหารหรือแพทย์",
                "This is general education, not treatment. If you have a medical condition, are pregnant, under 18, or worried about eating, talk to a dietitian or doctor.",
              )}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
