"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarCog, MessageCircle, Salad, Swords } from "lucide-react";
import { EquipmentIcon } from "@/components/art";
import { QuestCard, usePlan } from "@/components/quest";
import { Button, ButtonLink, cx } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { Embers, SpotlightCard, WordReveal } from "@/components/cinema";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { byId, GROUP_LABEL } from "@/mock/exercises";
import { DOW, DOW_SHORT, nextWorkout, orderDays, todayDay, WEEK_NO } from "@/mock/plan";

function useGreeting() {
  const t = useT();
  const [h, setH] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setH(new Date().getHours());
  }, []);
  if (h === null) return t("สวัสดี", "Hello");
  if (h < 12) return t("อรุณสวัสดิ์", "Good morning");
  if (h < 17) return t("สวัสดีตอนบ่าย", "Good afternoon");
  return t("สวัสดีตอนเย็น", "Good evening");
}

const TOUR: [string, string, string, string][] = [
  ["นี่คือท่าของวันนี้", "This is today's move", "กด “เริ่มออกกำลังกาย” แล้วตัวจับเวลาจะพาคุณไปทีละขั้น", "Tap “Start workout” and the timer guides you step by step."],
  ["เควสประจำวัน", "Your daily quest", "ทำให้ครบก่อนเที่ยงคืนเพื่อให้ไฟยังลุกอยู่", "Finish it before midnight to keep your flame lit."],
  ["เมนูหลัก", "Main menu", "แผน · คลังท่า · ชาเลนจ์ · โค้ช อยู่ที่เมนูนี้ ดูทัวร์ซ้ำได้ในการตั้งค่า", "Plan, Library, Challenges and Coach live here. Replay this tour in Settings."],
];

export default function Home() {
  const t = useT();
  const greet = useGreeting();
  const { prefs, set, real } = usePrefs();
  const plan = usePlan();
  const today = todayDay(plan);
  const next = nextWorkout(plan);
  const lead = byId(today.exercises[0] ?? "glute-bridge")!;
  const week = orderDays(plan, prefs.profile.weekStart);
  const workouts = plan.filter((d) => d.kind === "workout");
  const doneCount = plan.filter((d) => d.status === "done" && d.kind === "workout").length;
  const [tour, setTour] = useState(0);
  const showTour = !prefs.tourSeen;

  const equip = Array.from(new Set(today.exercises.flatMap((id) => byId(id)?.equipment ?? []))).filter((x) => x !== "bodyweight");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-fg-2">
          {t.l(DOW[today.dow])}
          {!real && <> · {t(`สัปดาห์ที่ ${WEEK_NO}`, `Week ${WEEK_NO}`)}</>}
        </p>
        <h1 className="font-display text-3xl font-semibold sm:text-5xl">
          <WordReveal key={greet} text={`${greet}, ${prefs.locale === "th" ? prefs.profile.name : prefs.profile.displayName}`} locale={t.locale} />
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* NEXT MOVE — the single hero action, staged like a film still */}
          <section
            aria-labelledby="today-h"
            className={cx("card grain relative isolate overflow-hidden rounded-[var(--radius-hero)] p-6 sm:p-8", showTour && tour === 0 && "ring-2 ring-accent")}
          >
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_80%_20%,color-mix(in_srgb,var(--accent)_20%,transparent)_0%,transparent_65%),radial-gradient(40%_60%_at_0%_100%,color-mix(in_srgb,var(--accent-2)_8%,transparent)_0%,transparent_70%)]" />
            <div aria-hidden className="light-beam absolute -right-[20%] -top-[30%] -z-10 h-[160%] w-[90%] opacity-70" />
            <Embers count={10} />
            <div className="grid items-center gap-6 sm:grid-cols-[1fr_260px]">
              <div>
                <p className="eyebrow flex items-center gap-3">
                  <span className="h-px w-8 bg-accent" aria-hidden />
                  {today.kind === "rest" ? t("วันนี้", "Today") : t("ท่าของวันนี้", "Today's move")}
                </p>
                <h2 id="today-h" className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-6xl">
                  {t.l(today.title)}
                </h2>
                {today.kind !== "rest" ? (
                  <div className="mt-5 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full border border-line bg-surface-1/70 px-3 py-1.5 backdrop-blur"><span className="tabular font-display text-base text-fg">{today.minutes}</span> <span className="text-fg-2">{t("นาที", "min")}</span></span>
                    <span className="rounded-full border border-line bg-surface-1/70 px-3 py-1.5 backdrop-blur"><span className="tabular font-display text-base text-fg">{today.exercises.length}</span> <span className="text-fg-2">{t("ท่า", "moves")}</span></span>
                    <span className="rounded-full border border-line bg-surface-1/70 px-3 py-1.5 text-fg-2 backdrop-blur">{today.focus.map((g) => t.l(GROUP_LABEL[g])).join(" · ")}</span>
                    {equip.length > 0 && (
                      <span className="flex items-center gap-2 rounded-full border border-line bg-surface-1/70 px-3 py-1.5 text-fg-2 backdrop-blur">
                        {equip.map((e) => (
                          <EquipmentIcon key={e} id={e} className="size-4" />
                        ))}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-fg-2">{t("พักให้ร่างกายฟื้นตัว เดินเบา ๆ ได้", "Let your body recover — a light walk is fine.")}</p>
                )}
              </div>
              <ExerciseVisual e={lead} mode="loop" map stage={false} className="aspect-[4/5] w-full !bg-transparent [filter:drop-shadow(0_0_24px_color-mix(in_srgb,var(--accent)_35%,transparent))]" />
            </div>
            {today.kind !== "rest" && (
              <ButtonLink href="/session" size="xl" className="mt-6 w-full shadow-[var(--glow)]">
                {t("เริ่มออกกำลังกาย", "Start workout")}
              </ButtonLink>
            )}
          </section>

          <nav aria-label={t("ทางลัด", "Quick actions")} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { href: "/coach", icon: MessageCircle, th: "ถามโค้ช", en: "Ask the coach" },
              { href: "/plan?edit=1", icon: CalendarCog, th: "แก้แผนสัปดาห์", en: "Edit this week" },
              { href: "/challenges/rep-battle", icon: Swords, th: "Rep Battle", en: "Rep Battle" },
              { href: "/nutrition", icon: Salad, th: "ไอเดียอาหาร", en: "Food ideas" },
            ].map(({ href, icon: Icon, th, en }) => (
              <Link key={href} href={href} className="group">
                <SpotlightCard className="card flex h-full flex-col gap-3 p-4 transition-transform duration-300 group-hover:-translate-y-0.5">
                  <span className="grid size-10 place-items-center rounded-[var(--radius-btn)] bg-surface-2 transition-colors group-hover:bg-accent-soft">
                    <Icon className="size-5 text-fg-2 transition-colors group-hover:text-accent" aria-hidden />
                  </span>
                  <span className="font-medium">{t(th, en)}</span>
                </SpotlightCard>
              </Link>
            ))}
          </nav>
        </div>

        <aside className="space-y-4">
          <QuestCard className={cx(showTour && tour === 1 && "ring-2 ring-accent")} />

          <section className="card p-5" aria-labelledby="week-h">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="week-h" className="font-display text-lg font-semibold">
                {t("สัปดาห์นี้", "This week")}
              </h2>
              <span className="tabular text-sm text-fg-2">
                {doneCount} / {workouts.length} {t("ครั้ง", "workouts")}
              </span>
            </div>
            <ol className="grid grid-cols-7 gap-1 text-center">
              {week.map((d) => (
                <li key={d.id} className="flex flex-col items-center gap-2">
                  <span className="text-xs text-fg-2">{t.l(DOW_SHORT[d.dow])}</span>
                  <span
                    aria-label={`${t.l(DOW[d.dow])}: ${d.status === "done" ? t("เสร็จแล้ว", "done") : d.status === "today" ? t("วันนี้", "today") : d.kind === "rest" ? t("พัก", "rest") : t("ยังไม่ถึง", "upcoming")}`}
                    className={cx(
                      "size-5 rounded-full",
                      d.status === "done" && "bg-accent",
                      d.status === "today" && "border-2 border-accent",
                      d.status === "upcoming" && d.kind !== "rest" && "bg-surface-3",
                      d.status === "past" && d.kind !== "rest" && "bg-surface-3 opacity-40",
                      d.kind === "rest" && "border border-dashed border-line",
                    )}
                  />
                </li>
              ))}
            </ol>
          </section>

          {next && (
            <Link href="/plan" className="card flex items-center justify-between p-5 hover:bg-surface-2">
              <div>
                <p className="text-sm text-fg-2">{t("ครั้งถัดไป", "Next up")}</p>
                <p className="font-medium">
                  {t.l(DOW[next.dow])} · {t.l(next.title)} · <span className="tabular">{next.minutes}</span> {t("นาที", "min")}
                </p>
              </div>
              <ArrowRight className="size-5 text-fg-2" aria-hidden />
            </Link>
          )}
        </aside>
      </div>

      {showTour && (
        <div role="dialog" aria-modal="false" aria-labelledby="tour-h" className="card rise fixed inset-x-4 top-20 z-40 mx-auto max-w-md p-5 shadow-2xl sm:bottom-8 sm:top-auto">
          <p className="text-xs text-fg-2">
            {t("แนะนำการใช้งาน", "Quick tour")} · <span className="tabular">{tour + 1}/3</span>
          </p>
          <h2 id="tour-h" className="font-display mt-1 text-lg font-semibold">
            {t(TOUR[tour][0], TOUR[tour][1])}
          </h2>
          <p className="mt-1 text-fg-2">{t(TOUR[tour][2], TOUR[tour][3])}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => set({ tourSeen: true })}>
              {t("ข้าม", "Skip")}
            </Button>
            <Button size="sm" onClick={() => (tour < 2 ? setTour(tour + 1) : set({ tourSeen: true }))}>
              {tour < 2 ? t("ถัดไป", "Next") : t("เข้าใจแล้ว", "Got it")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
