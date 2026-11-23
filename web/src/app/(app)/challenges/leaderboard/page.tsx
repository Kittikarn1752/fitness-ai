"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ChallengesNav } from "@/components/challenges-nav";
import { Flame } from "@/components/art";
import { Avatar } from "@/components/shell";
import { Badge, ButtonLink, cx, Segmented, Switch } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

/** DEMO leaderboard rows — display names + scores only (no health/profile data). */
const BATTLE = [
  ["Mint_K", 52, true], ["BankRuns", 49, true], ["NokFit", 47, false], ["TeeTee", 44, true], ["Fah.move", 41, false],
  ["Oat_22", 39, true], ["June", 37, false], ["P'Beam", 35, true], ["Kaimook", 34, false], ["Arm.D", 33, true],
] as const;
const STREAKS = [
  ["NokFit", 64], ["June", 51], ["Mint_K", 40], ["Oat_22", 33], ["TeeTee", 29], ["BankRuns", 24], ["Arm.D", 19], ["Kaimook", 17], ["Fah.move", 15], ["P'Beam", 14],
] as const;

export default function LeaderboardPage() {
  const t = useT();
  const { prefs, set } = usePrefs();
  const [board, setBoard] = useState<"battle" | "streak">("battle");
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [exercise, setExercise] = useState("squat");
  const rows = board === "battle" ? BATTLE.map(([n, s, v]) => ({ n, s, v })) : STREAKS.map(([n, s]) => ({ n, s, v: true }));
  const medal = ["text-[#e7c35a]", "text-[#c9ced6]", "text-[#d39a6a]"];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("ชาเลนจ์", "Challenges")}</h1>
      </div>
      <ChallengesNav />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card overflow-hidden" aria-labelledby="lb-h">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div className="flex items-center gap-3">
              <h2 id="lb-h" className="font-display text-xl font-semibold">{t("กระดานผู้นำ", "Leaderboard")}</h2>
              <Badge tone="warning">{t("ข้อมูลตัวอย่าง", "Demo data")}</Badge>
            </div>
            <Segmented
              label={t("ประเภท", "Board")}
              value={board}
              onChange={setBoard}
              size="sm"
              options={[
                { value: "battle", label: "Rep Battle" },
                { value: "streak", label: t("สตรีค", "Streak") },
              ]}
            />
          </div>
          <div className="flex flex-wrap gap-3 px-5 pt-4">
            {board === "battle" && (
              <label className="flex items-center gap-2 text-sm">
                <span className="text-fg-2">{t("ท่า", "Exercise")}</span>
                <select value={exercise} onChange={(e) => setExercise(e.target.value)} className="h-10 rounded-full border border-line bg-surface-2 px-3">
                  <option value="squat">{t("สควอทถือดัมเบล · 60 วิ", "Goblet squat · 60s")}</option>
                  <option value="pushup">{t("วิดพื้น · 60 วิ", "Push-up · 60s")}</option>
                  <option value="curl">{t("ดัมเบลเคิร์ล · 60 วิ", "Biceps curl · 60s")}</option>
                </select>
              </label>
            )}
            <Segmented
              size="sm"
              label={t("ช่วงเวลา", "Period")}
              value={period}
              onChange={setPeriod}
              options={[
                { value: "week", label: t("สัปดาห์นี้", "This week") },
                { value: "all", label: t("ทั้งหมด", "All time") },
              ]}
            />
          </div>
          <ol className="mt-3 divide-y divide-line">
            {rows.map((r, i) => (
              <li key={r.n} className="flex items-center gap-4 px-5 py-3">
                <span className={cx("tabular font-display w-7 text-center text-lg font-semibold", medal[i] ?? "text-fg-3")}>{i + 1}</span>
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-surface-3 font-display text-sm">{r.n[0]}</span>
                <span className="flex-1 font-medium">{r.n}</span>
                {board === "battle" && (
                  <span className="hidden sm:inline">
                    {r.v ? <Badge tone="success">{t("ยืนยันแล้ว", "Verified")}</Badge> : <Badge>{t("รายงานเอง", "Self-reported")}</Badge>}
                  </span>
                )}
                <span className="tabular font-display text-xl font-semibold">
                  {r.s}
                  <span className="ml-1 text-sm font-normal text-fg-2">{board === "battle" ? t("ครั้ง", "reps") : t("วัน", "days")}</span>
                </span>
              </li>
            ))}
          </ol>
          {prefs.showOnLeaderboard && (
            <div className="sticky bottom-20 flex items-center gap-4 border-t border-line bg-surface-2 px-5 py-3 sm:bottom-0" style={{ boxShadow: "inset 3px 0 0 var(--accent)" }}>
              <span className="tabular font-display w-7 text-center text-lg font-semibold">14</span>
              <Avatar size={36} />
              <span className="flex-1 font-medium">{t("คุณ", "You")} · {prefs.profile.displayName}</span>
              <span className="tabular font-display text-xl font-semibold">
                {board === "battle" ? 31 : 12}
                <span className="ml-1 text-sm font-normal text-fg-2">{board === "battle" ? t("ครั้ง", "reps") : t("วัน", "days")}</span>
              </span>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card grain relative isolate overflow-hidden p-6">
            <div aria-hidden className="spotlight absolute inset-0 -z-10" />
            <p className="font-display text-2xl font-semibold">Rep Battle</p>
            <p className="mt-2 text-fg-2">{t("เลือกท่า จับเวลา นับครั้งที่ทำได้ถูกต้อง", "Pick a move, beat the clock, count clean reps.")}</p>
            <ButtonLink href="/challenges/rep-battle" className="mt-5 w-full">{t("เริ่มแข่ง", "Start a battle")}</ButtonLink>
          </div>
          <div className="card p-6">
            <p className="flex items-center gap-2 font-display text-lg font-semibold">
              <ShieldCheck className="size-5 text-fg-2" aria-hidden /> {t("ความเป็นส่วนตัว", "Privacy")}
            </p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <span>{t("แสดงฉันบนกระดานผู้นำ", "Show me on the leaderboard")}</span>
              <Switch checked={prefs.showOnLeaderboard} onChange={(v) => set({ showOnLeaderboard: v })} label={t("แสดงฉันบนกระดานผู้นำ", "Show me on the leaderboard")} />
            </div>
            <p className="mt-3 text-sm text-fg-2">{t("แสดงเฉพาะชื่อเล่นและคะแนน ไม่มีข้อมูลสุขภาพหรือโปรไฟล์", "Only your display name and score are shown — never health or profile data.")}</p>
          </div>
          <div className="card flex items-center gap-3 p-5 text-sm text-fg-2">
            <Flame size={22} animate={false} />
            {t("“ยืนยันแล้ว” ในอนาคตหมายถึงคะแนนที่เซิร์ฟเวอร์ตรวจแล้ว ตอนนี้เป็นตัวอย่าง", "“Verified” will mean server-checked scores; shown here as a sample.")}
          </div>
        </aside>
      </div>
    </div>
  );
}
