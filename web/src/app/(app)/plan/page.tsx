"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowDown, ArrowUp, Check, Info, Moon, Pencil, RefreshCw, Repeat2 } from "lucide-react";
import { EquipmentIcon } from "@/components/art";
import { usePlan } from "@/components/quest";
import { Badge, Button, ButtonLink, cx, Dialog } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { byId, GROUP_LABEL, repsLabel } from "@/mock/exercises";
import { alternativesFor, DOW, DOW_SHORT, orderDays, planReasons, todayDay } from "@/mock/plan";
import { usePlanStore } from "@/lib/plan-store";

function PlanInner() {
  const t = useT();
  const params = useSearchParams();
  const { prefs } = usePrefs();
  const plan = usePlan();
  const week = orderDays(plan, prefs.profile.weekStart);
  const store = usePlanStore();
  // until the user picks a day, follow "today" (known only after the plan/date loads)
  const [picked, setSel] = useState<string | null>(null);
  const sel = picked ?? todayDay(plan).id;
  const [edit, setEdit] = useState(params.get("edit") === "1");
  const [swapFor, setSwapFor] = useState<string | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const day = plan.find((d) => d.id === sel)!;

  const writeOrder = (ids: string[]) => void store.writeDay(day.id, ids);
  const move = (i: number, dir: -1 | 1) => {
    const ids = [...day.exercises];
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    writeOrder(ids);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-fg-2">{store.saving ? t("กำลังบันทึก…", "Saving…") : t("สัปดาห์นี้", "This week")}</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("แผนสัปดาห์นี้", "This week's plan")}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant={edit ? "primary" : "secondary"} onClick={() => setEdit(!edit)} aria-pressed={edit}>
            {edit ? <Check className="size-4" aria-hidden /> : <Pencil className="size-4" aria-hidden />}
            {edit ? t("เสร็จสิ้น", "Done") : t("แก้ไขแผน", "Edit plan")}
          </Button>
          <Button variant="ghost" onClick={() => setConfirmRegen(true)}>
            <RefreshCw className="size-4" aria-hidden />
            {t("สร้างใหม่", "Regenerate")}
          </Button>
        </div>
      </div>

      {/* Week strip */}
      <div role="tablist" aria-label={t("วันในสัปดาห์", "Days of the week")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
        {week.map((d) => {
          const on = d.id === sel;
          return (
            <button
              key={d.id}
              role="tab"
              aria-selected={on}
              onClick={() => setSel(d.id)}
              className={cx(
                "card relative flex min-w-[112px] flex-col gap-2 p-3 text-left transition-colors sm:min-w-0",
                on ? "!border-accent ring-1 ring-accent" : "hover:bg-surface-2",
                d.kind === "rest" && !on && "bg-transparent",
                d.kind === "mobility" && "border-dashed",
              )}
            >
              <span className="flex items-center justify-between text-xs text-fg-2">
                <span>{t.l(DOW_SHORT[d.dow])}</span>
                {d.status === "done" && <Check className="size-4 text-success" aria-label={t("เสร็จแล้ว", "Done")} />}
                {d.isToday && <Badge tone="accent">{t("วันนี้", "Today")}</Badge>}
              </span>
              {d.kind === "rest" ? (
                <span className="flex items-center gap-1.5 text-fg-3">
                  <Moon className="size-4" aria-hidden /> {t("พัก", "Rest")}
                </span>
              ) : (
                <>
                  <span className="font-display leading-tight font-semibold">{t.l(d.title)}</span>
                  <span className="tabular text-xs text-fg-2">
                    {d.minutes} {t("นาที", "min")}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card p-5 sm:p-6" aria-labelledby="day-h">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="day-h" className="font-display text-2xl font-semibold">
                {t.l(DOW[day.dow])} · {t.l(day.title)}
              </h2>
              {day.kind !== "rest" && (
                <p className="mt-1 flex flex-wrap gap-1.5">
                  {day.focus.map((g) => (
                    <Badge key={g}>{t.l(GROUP_LABEL[g])}</Badge>
                  ))}
                </p>
              )}
            </div>
            {day.kind !== "rest" && (
              <span className="tabular text-fg-2">
                {day.minutes} {t("นาที", "min")}
              </span>
            )}
          </div>

          {day.kind === "rest" ? (
            <div className="mt-8 grid place-items-center py-10 text-center">
              <Moon className="size-10 text-fg-3" aria-hidden />
              <p className="mt-3 font-medium">{t("วันพัก", "Rest day")}</p>
              <p className="max-w-sm text-fg-2">{t("กล้ามเนื้อเติบโตตอนพัก เดินเล่นเบา ๆ ได้ถ้าอยากขยับ", "Recovery is part of training. A gentle walk is fine if you want to move.")}</p>
            </div>
          ) : (
            <ol className="mt-5 divide-y divide-line">
              <li className="flex items-center gap-4 py-3 text-fg-2">
                <span className="grid size-14 place-items-center rounded-[var(--radius-btn)] bg-surface-2 text-xs">{t("วอร์ม", "Warm")}</span>
                {t("วอร์มอัพ · 5 นาที", "Warm-up · 5 min")}
              </li>
              {day.exercises.map((id, i) => {
                const e = byId(id)!;
                return (
                  <li key={id + i} className="flex items-center gap-4 py-3">
                    <Link href={`/library/${e.id}`} className="shrink-0">
                      <ExerciseVisual e={e} mode="ghost" className="h-14 w-[72px] !rounded-[var(--radius-btn)]" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/library/${e.id}`} className="font-medium hover:underline">
                        {t.l(e.name)}
                      </Link>
                      <p className="tabular text-sm text-fg-2">
                        {e.sets} × {repsLabel(e, t)} · {t("พัก", "Rest")} {e.restSec}s
                      </p>
                    </div>
                    <span className="hidden gap-1 text-fg-3 sm:flex">
                      {e.equipment.filter((x) => x !== "bodyweight").map((x) => (
                        <EquipmentIcon key={x} id={x} className="size-4" />
                      ))}
                    </span>
                    {edit && (
                      <span className="flex items-center gap-1">
                        <Button variant="quiet" size="sm" className="!px-2.5" aria-label={t("เลื่อนขึ้น", "Move up")} disabled={i === 0} onClick={() => move(i, -1)}>
                          <ArrowUp className="size-4" />
                        </Button>
                        <Button variant="quiet" size="sm" className="!px-2.5" aria-label={t("เลื่อนลง", "Move down")} disabled={i === day.exercises.length - 1} onClick={() => move(i, 1)}>
                          <ArrowDown className="size-4" />
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setSwapFor(id)}>
                          <Repeat2 className="size-4" aria-hidden />
                          <span className="hidden sm:inline">{t("สลับ", "Swap")}</span>
                        </Button>
                      </span>
                    )}
                  </li>
                );
              })}
              <li className="flex items-center gap-4 py-3 text-fg-2">
                <span className="grid size-14 place-items-center rounded-[var(--radius-btn)] bg-surface-2 text-xs">{t("คูล", "Cool")}</span>
                {t("คูลดาวน์และยืดเหยียด · 5 นาที", "Cool-down stretch · 5 min")}
              </li>
            </ol>
          )}

          {day.kind !== "rest" && (day.status === "today" || day.status === "upcoming") && !edit && (
            <ButtonLink href={`/session?day=${day.id}`} size="lg" className="mt-5 w-full sm:w-auto">
              {day.status === "today" ? t("เริ่มเลย", "Start now") : t(`เริ่ม${t.l(DOW[day.dow])}ล่วงหน้า`, `Start ${t.l(DOW[day.dow])} early`)}
            </ButtonLink>
          )}
        </section>

        <aside className="card h-fit p-5 sm:p-6" aria-labelledby="why-h">
          <h2 id="why-h" className="font-display text-lg font-semibold">
            {t("ทำไมถึงเป็นแผนนี้", "Why this plan")}
          </h2>
          <ul className="mt-4 space-y-3">
            {planReasons(prefs.profile).map((r) => (
              <li key={r.en} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                <span>{t.l(r)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex gap-2 border-t border-line pt-4 text-sm text-fg-2">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("คำแนะนำทั่วไป หยุดท่าที่ทำให้เจ็บ และปรึกษาผู้เชี่ยวชาญเมื่อจำเป็น", "General guidance. Stop any movement that causes pain and seek professional advice when needed.")}
          </p>
          <Link href="/settings#training" className="mt-4 inline-block text-sm text-fg-2 underline underline-offset-4 hover:text-fg">
            {t("ปรับเป้าหมาย ตาราง หรืออุปกรณ์", "Change goal, schedule or equipment")}
          </Link>
        </aside>
      </div>

      <Dialog
        open={!!swapFor}
        onClose={() => setSwapFor(null)}
        title={t("สลับท่า", "Swap exercise")}
      >
        {swapFor && (
          <ul className="space-y-2">
            {alternativesFor(swapFor, prefs.profile).map((alt) => (
              <li key={alt.id}>
                <button
                  className="flex w-full items-center gap-3 rounded-[var(--radius-btn)] border border-line p-2 text-left text-fg hover:bg-surface-2"
                  onClick={() => {
                    writeOrder(day.exercises.map((x) => (x === swapFor ? alt.id : x)));
                    setSwapFor(null);
                  }}
                >
                  <ExerciseVisual e={alt} mode="ghost" className="h-12 w-16 !rounded-[10px]" />
                  <span className="font-medium">{t.l(alt.name)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Dialog>

      <Dialog
        open={confirmRegen}
        onClose={() => setConfirmRegen(false)}
        title={t("สร้างแผนใหม่?", "Regenerate plan?")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmRegen(false)}>
              {t("ยกเลิก", "Cancel")}
            </Button>
            <Button
              onClick={() => {
                void store.regenerate();
                setConfirmRegen(false);
              }}
            >
              {t("สร้างใหม่", "Regenerate")}
            </Button>
          </>
        }
      >
        <p>{t("การแก้ไขที่คุณทำเองในสัปดาห์นี้จะหายไป", "Your manual edits for this week will be replaced.")}</p>
      </Dialog>
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense>
      <PlanInner />
    </Suspense>
  );
}
