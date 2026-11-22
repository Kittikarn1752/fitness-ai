"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { cx, Tally } from "./ui";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { buildPlan } from "@/mock/plan";
import { QUEST_TASKS, TIME_LEFT } from "@/mock/quests";

export function usePlan() {
  const { prefs } = usePrefs();
  return useMemo(() => buildPlan(prefs.profile, prefs.planOrder), [prefs.profile, prefs.planOrder]);
}

export function QuestList({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const { prefs, set } = usePrefs();
  const toggle = (id: string) =>
    set({ questDone: prefs.questDone.includes(id) ? prefs.questDone.filter((x) => x !== id) : [...prefs.questDone, id] });

  return (
    <ul className="space-y-1">
      {QUEST_TASKS.map((q) => {
        const done = prefs.questDone.includes(q.id);
        return (
          <li key={q.id} className="flex items-center gap-3 rounded-[var(--radius-btn)] py-1.5">
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => toggle(q.id)}
              className={cx(
                "grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors",
                done ? "border-success bg-success text-bg" : "border-line hover:border-fg-3",
              )}
              aria-label={t.l(q.label)}
            >
              {done && <Check className="size-4" strokeWidth={3} aria-hidden />}
            </button>
            <div className="min-w-0 flex-1">
              <p className={cx("leading-snug", done && "text-fg-2 line-through decoration-fg-3")}>{t.l(q.label)}</p>
              {!compact && <p className="text-sm text-fg-2">{t.l(q.detail)}</p>}
            </div>
            {q.href && !done && (
              <Link href={q.href} className="inline-flex h-9 items-center rounded-full bg-accent px-3.5 text-sm font-medium text-on-accent">
                {t("เริ่ม", "Start")}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function QuestCard({ className }: { className?: string }) {
  const t = useT();
  const { prefs } = usePrefs();
  const done = QUEST_TASKS.filter((q) => prefs.questDone.includes(q.id)).length;
  return (
    <section className={cx("card p-5", className)} aria-labelledby="quest-h">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="quest-h" className="font-display text-lg font-semibold">
          {t("เควสประจำวัน", "Daily quest")}
        </h2>
        <span className="tabular text-sm text-fg-2">
          {done} / {QUEST_TASKS.length} {t("เสร็จแล้ว", "done")}
        </span>
      </div>
      <Tally total={QUEST_TASKS.length} done={done} label={t("ความคืบหน้าเควส", "Quest progress")} className="mb-3" />
      <QuestList compact />
      <Link href="/challenges" className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm text-fg-2 hover:text-fg">
        <span className="tabular">
          {done === QUEST_TASKS.length
            ? t("ครบแล้ว! ไฟของวันนี้ลุกแล้ว", "All done! Today's flame is lit")
            : t(`รีเซ็ตเที่ยงคืน · เหลือ ${TIME_LEFT.h} ชม. ${TIME_LEFT.m} นาที`, `Resets at midnight · ${TIME_LEFT.h}h ${TIME_LEFT.m}m left`)}
        </span>
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
