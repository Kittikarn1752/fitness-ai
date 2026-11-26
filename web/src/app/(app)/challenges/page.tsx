"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { ChallengesNav } from "@/components/challenges-nav";
import { Flame, type FlameState } from "@/components/art";
import { QuestList } from "@/components/quest";
import { cx, ProtoNote, Segmented, Tally } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useQuest } from "@/lib/quest-store";
import { QUEST_TASKS } from "@/mock/quests";

function useCountdown(start: number) {
  const [left, setLeft] = useState(start);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeft(start);
  }, [start]);
  useEffect(() => {
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function QuestsPage() {
  const t = useT();
  const quest = useQuest();
  const live = quest.flame;
  const [preview, setPreview] = useState<"live" | FlameState>("live");
  const loading = preview === "live" && quest.loading;
  const state: FlameState = preview === "live" ? (loading ? "ember" : live) : preview;
  const done = QUEST_TASKS.filter((q) => quest.done.includes(q.id)).length;
  const streak = preview === "live" ? quest.streak : state === "out" ? 0 : state === "lit" ? quest.streak + (live === "lit" ? 0 : 1) : quest.streak;
  const clock = useCountdown(quest.secondsLeft);

  const headline: Record<FlameState, [string, string]> = {
    lit: ["ไฟของวันนี้ลุกแล้ว!", "Today's flame is lit!"],
    ember: ["ทำเควสให้ครบเพื่อรักษาไฟ", "Finish today's quest to keep your flame"],
    out: ["ไฟดับแล้ว — เริ่มใหม่วันนี้ได้เลย", "Your flame went out — start fresh today"],
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("ชาเลนจ์", "Challenges")}</h1>
      <ChallengesNav />

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr_340px]">
        {/* Flame hero */}
        <section className="card grain relative isolate overflow-hidden rounded-[var(--radius-hero)] p-6 text-center lg:col-span-1" aria-labelledby="flame-h">
          <div aria-hidden className={cx("absolute inset-0 -z-10", state !== "out" && "spotlight")} />
          <Flame state={state} size={120} className="mx-auto mt-2" title={t.l({ th: headline[state][0], en: headline[state][1] })} />
          <p className="tabular font-display mt-4 text-7xl font-semibold leading-none">{loading ? "–" : streak}</p>
          <p className="text-fg-2">{t("วันติดต่อกัน", "day streak")}</p>
          <h2 id="flame-h" className="font-display mt-5 text-xl font-semibold" aria-live="polite">{loading ? t("กำลังโหลดสถานะไฟ…", "Loading your flame…") : t(...headline[state])}</h2>
          {state !== "lit" && !loading && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-fg-2">
              <Clock className="size-4" aria-hidden />
              <span className="tabular">{clock}</span> {t("ก่อนเที่ยงคืน", "until midnight")}
            </p>
          )}
          {!loading && <p className="mt-4 text-sm text-fg-3">{t(`สถิติสูงสุด ${quest.best} วัน`, `Best: ${quest.best} days`)}</p>}
        </section>

        {/* Today's quest */}
        <section className="card p-6" aria-labelledby="q-h">
          <div className="flex items-center justify-between">
            <h2 id="q-h" className="font-display text-xl font-semibold">{t("เควสวันนี้", "Today's quest")}</h2>
            <span className="tabular text-fg-2">{done}/{QUEST_TASKS.length}</span>
          </div>
          <Tally total={QUEST_TASKS.length} done={done} label={t("ความคืบหน้าเควส", "Quest progress")} className="my-4" height="h-2.5" />
          <QuestList />
          <p className="mt-4 border-t border-line pt-4 text-sm text-fg-2">
            {t("ทำครบทั้งสามข้อก่อนเที่ยงคืน (เวลาท้องถิ่นของคุณ) ไฟจะลุกต่อ", "Complete all three before midnight (your local time) to keep your flame.")}
          </p>
        </section>

        {/* Rules */}
        <aside className="card p-6" aria-labelledby="rules-h">
          <h2 id="rules-h" className="font-display text-lg font-semibold">{t("ไฟทำงานอย่างไร", "How the flame works")}</h2>
          <ul className="mt-4 space-y-4">
            {(
              [
                ["lit", "เข้าแอปแล้วเห็นสถานะไฟของวันนี้ทันที", "Signing in shows today's flame."],
                ["ember", "ทำเควสประจำวันให้ครบก่อนเที่ยงคืน เพื่อรักษาและเพิ่มสตรีค", "Finish the daily quest before midnight to keep and grow your streak."],
                ["out", "ถ้าไม่ครบ ไฟดับและสตรีคเริ่มนับใหม่ — วันพรุ่งนี้เริ่มใหม่ได้เสมอ", "Miss it and the flame goes out, the streak resets — you can always restart tomorrow."],
              ] as [FlameState, string, string][]
            ).map(([st, th, en]) => (
              <li key={st} className="flex gap-3">
                <Flame state={st} size={28} animate={false} className="shrink-0" />
                <span className="text-fg-2">{t(th, en)}</span>
              </li>
            ))}
          </ul>
          {/* state preview is a demo-mode aid only; real users always see their live flame */}
          {!quest.real && (
          <div className="mt-6 border-t border-line pt-4">
            <p className="mb-2 text-xs text-fg-3">{t("ดูตัวอย่างสถานะ (โหมดเดโม)", "Preview states (demo mode)")}</p>
            <Segmented<"live" | FlameState>
              size="sm"
              label={t("ดูตัวอย่างสถานะไฟ", "Preview flame state")}
              value={preview}
              onChange={setPreview}
              options={[
                { value: "live", label: t("จริง", "Live") },
                { value: "lit", label: t("ลุก", "Lit") },
                { value: "ember", label: t("ใกล้ดับ", "At risk") },
                { value: "out", label: t("ดับ", "Out") },
              ]}
            />
          </div>
          )}
        </aside>
      </div>

      {/* Month */}
      <section className="card p-6" aria-labelledby="month-h">
        <h2 id="month-h" className="font-display text-lg font-semibold">{t("พฤศจิกายน", "November")}</h2>
        <ol className="mt-4 grid grid-cols-7 gap-2 sm:gap-3">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const st = d === quest.todayDom ? state : quest.month[d];
            const future = d > quest.todayDom;
            return (
              <li
                key={d}
                className={cx(
                  "flex aspect-square flex-col items-center justify-center gap-0.5 rounded-[var(--radius-btn)] border text-xs sm:text-sm",
                  d === quest.todayDom ? "border-accent" : "border-line",
                  future && "opacity-40",
                )}
                aria-label={`${d}: ${future ? "-" : st}`}
              >
                <span className="tabular text-fg-2">{d}</span>
                {!future && st && <Flame state={st} size={18} animate={false} />}
              </li>
            );
          })}
        </ol>
        <ProtoNote className="mt-4">
          {t("ตรรกะเวลาเที่ยงคืน เขตเวลา และเวลาออมแสงจะคำนวณที่เซิร์ฟเวอร์และมีชุดทดสอบในเวอร์ชันจริง", "Midnight cutoff, timezone and DST handling will run server-side with tests in production.")}
        </ProtoNote>
      </section>
    </div>
  );
}
