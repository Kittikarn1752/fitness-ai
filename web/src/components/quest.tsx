"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { cx, Tally } from "./ui";
import { useT } from "@/lib/i18n";
import { usePlanStore } from "@/lib/plan-store";
import { useQuest } from "@/lib/quest-store";
import { QUEST_TASKS } from "@/mock/quests";
import { todayDay } from "@/mock/plan";

/** This week's days (server plan in real mode, demo week otherwise). */
export function usePlan() {
  return usePlanStore().days;
}

export function QuestList({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const quest = useQuest();
  const days = usePlanStore().days;
  const today = quest.real ? todayDay(days) : undefined;
  // real mode: describe today's actual plan instead of the demo text
  const detail = (id: string, fallback: { th: string; en: string }) => {
    if (id !== "workout" || !today) return t.l(fallback);
    return today.kind === "rest"
      ? t("วันพัก · ทำเซสชันเบา ๆ ก็นับ", "Rest day · a light session counts")
      : `${t.l(today.title)} · ${today.minutes} ${t("นาที", "min")}`;
  };

  return (
    <ul className="space-y-1">
      {QUEST_TASKS.map((q) => {
        const done = quest.done.includes(q.id);
        const manual = quest.canToggle(q.id);
        return (
          <li key={q.id} className="flex items-center gap-3 rounded-[var(--radius-btn)] py-1.5">
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => manual && quest.toggle(q.id)}
              aria-disabled={!manual || undefined}
              title={!manual ? t("ติ๊กเองอัตโนมัติเมื่อจบการออกกำลังกาย", "Ticks itself when you finish a workout") : undefined}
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
              {!compact && <p className="text-sm text-fg-2">{detail(q.id, q.detail)}</p>}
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
  const quest = useQuest();
  const done = QUEST_TASKS.filter((q) => quest.done.includes(q.id)).length;
  const h = Math.floor(quest.secondsLeft / 3600);
  const m = Math.floor((quest.secondsLeft % 3600) / 60);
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
          {quest.loading
            ? t("กำลังโหลดเควส…", "Loading quest…")
            : done === QUEST_TASKS.length
            ? t("ครบแล้ว! ไฟของวันนี้ลุกแล้ว", "All done! Today's flame is lit")
            : t(`รีเซ็ตเที่ยงคืน · เหลือ ${h} ชม. ${m} นาที`, `Resets at midnight · ${h}h ${m}m left`)}
        </span>
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
