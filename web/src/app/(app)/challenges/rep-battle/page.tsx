"use client";

import { useEffect, useState } from "react";
import { Grid3x3, Hourglass, RotateCcw } from "lucide-react";
import { ChallengesNav } from "@/components/challenges-nav";
import { RestRing } from "@/components/art";
import { PoseThumb } from "@/components/pose";
import { Badge, Button, ButtonLink, Chip, cx, ProtoNote } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { byId } from "@/mock/exercises";

const MOVES = ["bodyweight-squat", "push-up", "biceps-curl", "glute-bridge"];
const BEST: Record<string, number> = { "bodyweight-squat": 31, "push-up": 14, "biceps-curl": 26, "glute-bridge": 28 };

type Phase = "setup" | "countdown" | "live" | "result";

export default function RepBattlePage() {
  const t = useT();
  const [move, setMove] = useState(MOVES[0]);
  const [secs, setSecs] = useState(60);
  const [phase, setPhase] = useState<Phase>("setup");
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(60);
  const [reps, setReps] = useState(0);
  const e = byId(move)!;

  useEffect(() => {
    if (phase !== "countdown" && phase !== "live") return;
    const id = setInterval(() => {
      if (phase === "countdown") setCount((c) => c - 1);
      else setLeft((l) => l - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (phase === "countdown" && count <= 0) { setPhase("live"); setLeft(secs); }
    if (phase === "live" && left <= 0) setPhase("result");
  }, [phase, count, left, secs]);

  const start = () => { setReps(0); setCount(3); setPhase("countdown"); };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("ชาเลนจ์", "Challenges")}</h1>
      <ChallengesNav />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card grain relative isolate overflow-hidden rounded-[var(--radius-hero)] p-6 sm:p-8" aria-labelledby="rb-h">
          <div aria-hidden className="spotlight absolute inset-0 -z-10" />
          <div className="flex items-center justify-between gap-3">
            <h2 id="rb-h" className="font-display text-2xl font-semibold">Rep Battle</h2>
            <Badge tone="accent">{t("อนุมัติแล้ว", "Approved")}</Badge>
          </div>

          {phase === "setup" && (
            <div className="mt-6 space-y-6">
              <div>
                <p className="mb-3 font-medium">{t("เลือกท่า", "Choose a move")}</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {MOVES.map((id) => {
                    const x = byId(id)!;
                    return (
                      <button key={id} aria-pressed={move === id} onClick={() => setMove(id)} className={cx("rounded-[var(--radius-card)] border p-2 text-left transition-colors", move === id ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-2")}>
                        <PoseThumb start={x.start} end={x.end} primary={x.primary} secondary={x.secondary} className="aspect-[5/4] !rounded-[10px]" title={t.l(x.name)} />
                        <span className="mt-2 block text-sm font-medium leading-tight">{t.l(x.name).replace(/\s*\(.*\)/, "")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="mb-3 font-medium">{t("เวลา", "Time limit")}</p>
                <div className="flex gap-2">
                  {[30, 60, 90].map((n) => (
                    <Chip key={n} selected={secs === n} onClick={() => setSecs(n)}>{n} {t("วินาที", "sec")}</Chip>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-fg-2">{t(`สถิติของคุณ: ${BEST[move]} ครั้ง`, `Your best: ${BEST[move]} reps`)}</p>
                <Button size="xl" onClick={start}>{t("เริ่มแข่ง", "Start battle")}</Button>
              </div>
            </div>
          )}

          {phase === "countdown" && (
            <div className="grid min-h-[360px] place-items-center" aria-live="assertive">
              <p className="tabular font-display text-[160px] font-semibold leading-none text-accent">{Math.max(count, 1)}</p>
            </div>
          )}

          {phase === "live" && (
            <div className="mt-6 grid items-center gap-8 sm:grid-cols-2">
              <div className="grid place-items-center">
                <RestRing remaining={left} total={secs} size={220} label={t("เวลาที่เหลือ", "time left")} />
              </div>
              <div className="text-center">
                <p className="tabular font-display text-[120px] font-semibold leading-none" aria-live="polite">{reps}</p>
                <p className="text-fg-2">{t("ครั้ง", "reps")} · {t.l(e.name).replace(/\s*\(.*\)/, "")}</p>
                <button
                  onClick={() => setReps((r) => r + 1)}
                  className="live-glow mt-6 grid size-36 place-items-center justify-self-center rounded-full bg-hot font-display text-lg font-semibold text-on-accent transition-transform active:scale-95 mx-auto"
                >
                  {t("แตะทุกครั้ง", "Tap each rep")}
                </button>
              </div>
            </div>
          )}

          {phase === "result" && (
            <div className="mt-8 text-center">
              <p className="text-fg-2">{t.l(e.name)} · {secs} {t("วินาที", "sec")}</p>
              <p className="tabular font-display mt-2 text-[110px] font-semibold leading-none">{reps}</p>
              <p className="mt-2 text-lg">
                {reps > BEST[move] ? t("สถิติใหม่!", "New personal best!") : t(`อีก ${BEST[move] - reps + 1} ครั้งจะทำลายสถิติ`, `${BEST[move] - reps + 1} more to beat your best`)}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button size="lg" onClick={start}><RotateCcw className="size-5" aria-hidden /> {t("อีกรอบ", "Again")}</Button>
                <Button size="lg" variant="secondary" onClick={() => setPhase("setup")}>{t("เปลี่ยนท่า", "Change move")}</Button>
                <ButtonLink size="lg" variant="ghost" href="/challenges/leaderboard">{t("ดูกระดานผู้นำ", "Leaderboard")}</ButtonLink>
              </div>
            </div>
          )}
          <ProtoNote className="mt-8">
            {t("ต้นแบบนี้นับด้วยการแตะเอง การนับด้วยกล้องจะมาในเฟสสุดท้าย คะแนนที่นับเองจะติดป้าย “รายงานเอง”", "Manual tap counting in this prototype. Camera counting comes in the final phase; manual scores are labelled “self-reported”.")}
          </ProtoNote>
        </section>

        <aside className="space-y-4" aria-labelledby="proposals-h">
          <h2 id="proposals-h" className="font-display text-lg font-semibold">{t("ไอเดียเกมเพิ่มเติม", "More game ideas")}</h2>
          {[
            { icon: Grid3x3, th: "Workout Bingo", en: "Workout Bingo", dth: "ทำภารกิจสั้น ๆ ให้ครบเป็นแถวบนตาราง", den: "Complete short movement tasks to fill a row on a grid." },
            { icon: Hourglass, th: "Endurance Survival", en: "Endurance Survival", dth: "ผ่านรอบออกกำลังและพักที่ยากขึ้นเรื่อย ๆ", den: "Survive rounds of exercise and rest that get harder." },
          ].map(({ icon: Icon, th, en, dth, den }) => (
            <article key={en} className="card border-dashed p-5 opacity-80">
              <div className="flex items-start justify-between gap-3">
                <Icon className="size-6 text-fg-3" aria-hidden />
                <Badge tone="warning">{t("ยังไม่อนุมัติ · ดูตัวอย่างเท่านั้น", "Not approved · preview only")}</Badge>
              </div>
              <p className="font-display mt-3 text-lg font-semibold">{t(th, en)}</p>
              <p className="mt-1 text-sm text-fg-2">{t(dth, den)}</p>
            </article>
          ))}
        </aside>
      </div>
    </div>
  );
}
