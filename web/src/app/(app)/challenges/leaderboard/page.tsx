"use client";

import { useEffect, useState } from "react";
import { EyeOff, ShieldCheck, Trophy } from "lucide-react";
import { ChallengesNav } from "@/components/challenges-nav";
import { Flame } from "@/components/art";
import { Badge, ButtonLink, Chip, cx, Segmented, Switch } from "@/components/ui";
import { BATTLE_DURATIONS, BATTLE_MOVES, type BattleDuration, type BattleMove } from "@/lib/battle";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { byId } from "@/mock/exercises";
import { getLeaderboard, type BoardRow } from "@/server/battle";

/** Demo-mode rows (no Supabase configured) — display names + scores only. */
const DEMO_BATTLE = [["Mint_K", 52], ["BankRuns", 49], ["NokFit", 47], ["TeeTee", 44], ["Fah.move", 41], ["Oat_22", 39], ["June", 37], ["P'Beam", 35]] as const;
const DEMO_STREAK = [["NokFit", 64], ["June", 51], ["Mint_K", 40], ["Oat_22", 33], ["TeeTee", 29], ["BankRuns", 24], ["Arm.D", 19], ["Kaimook", 17]] as const;
const demoRows = (src: readonly (readonly [string, number])[]): BoardRow[] => src.map(([name, score], i) => ({ rank: i + 1, name, score, me: false }));

type Load = { status: "loading" } | { status: "error" } | { status: "ready"; rows: BoardRow[]; optedIn: boolean };

export default function LeaderboardPage() {
  const t = useT();
  const { prefs, set, real, synced } = usePrefs();
  const [board, setBoard] = useState<"battle" | "streak">("battle");
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [move, setMove] = useState<BattleMove>("goblet-squat");
  const [secs, setSecs] = useState<BattleDuration>(60);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [retry, setRetry] = useState(0);
  const medal = ["text-[#e7c35a]", "text-[#c9ced6]", "text-[#d39a6a]"];
  const unit = board === "battle" ? t("ครั้ง", "reps") : t("วัน", "days");

  useEffect(() => {
    if (!real) return;
    if (!synced) return;
    let alive = true;
    // wait for the debounced settings save (prefs.tsx, 600 ms) when the opt-in switch changes
    const id = window.setTimeout(() => {
      setLoad({ status: "loading" });
      getLeaderboard(board === "battle" ? { board, exercise: move, duration: secs, period } : { board }).then((r) => {
        if (!alive) return;
        setLoad(r.ok ? { status: "ready", rows: r.data.rows, optedIn: r.data.optedIn } : { status: "error" });
      });
    }, 700);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [real, synced, board, move, secs, period, prefs.showOnLeaderboard, retry]);

  const view: Load = real ? load : { status: "ready", rows: demoRows(board === "battle" ? DEMO_BATTLE : DEMO_STREAK), optedIn: prefs.showOnLeaderboard };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("ชาเลนจ์", "Challenges")}</h1>
      <ChallengesNav />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card overflow-hidden" aria-labelledby="lb-h">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div className="flex items-center gap-3">
              <h2 id="lb-h" className="font-display text-xl font-semibold">{t("กระดานผู้นำ", "Leaderboard")}</h2>
              {!real && <Badge tone="warning">{t("ข้อมูลตัวอย่าง", "Demo data")}</Badge>}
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

          {board === "battle" ? (
            <div className="flex flex-wrap items-center gap-3 px-5 pt-4">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-fg-2">{t("ท่า", "Exercise")}</span>
                <select value={move} onChange={(e) => setMove(e.target.value as BattleMove)} className="h-10 rounded-full border border-line bg-surface-2 px-3">
                  {BATTLE_MOVES.map((id) => (
                    <option key={id} value={id}>{t.l(byId(id)!.name).replace(/\s*\(.*\)/, "")}</option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2" role="group" aria-label={t("เวลา", "Time limit")}>
                {BATTLE_DURATIONS.map((n) => (
                  <Chip key={n} selected={secs === n} onClick={() => setSecs(n)}>{n} {t("วิ", "s")}</Chip>
                ))}
              </div>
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
          ) : (
            <p className="px-5 pt-4 text-sm text-fg-2">{t("สตรีคปัจจุบัน — วันที่ทำเควสครบติดต่อกัน", "Current streak — consecutive days with the daily quest complete")}</p>
          )}

          {view.status === "loading" && (
            <ol className="mt-3 divide-y divide-line" aria-busy="true" aria-label={t("กำลังโหลด", "Loading")}>
              {Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="flex items-center gap-4 px-5 py-3">
                  <span className="h-5 w-7 animate-pulse rounded bg-surface-3 motion-reduce:animate-none" />
                  <span className="size-9 animate-pulse rounded-full bg-surface-3 motion-reduce:animate-none" />
                  <span className="h-4 flex-1 animate-pulse rounded bg-surface-3 motion-reduce:animate-none" />
                </li>
              ))}
            </ol>
          )}

          {view.status === "error" && (
            <div className="px-5 py-10 text-center" role="alert">
              <p className="text-fg-2">{t("โหลดกระดานผู้นำไม่สำเร็จ", "Couldn't load the leaderboard")}</p>
              <button onClick={() => setRetry((n) => n + 1)} className="mt-3 rounded-full border border-line px-4 py-2 text-sm hover:bg-surface-2">{t("ลองใหม่", "Try again")}</button>
            </div>
          )}

          {view.status === "ready" && view.rows.length === 0 && (
            <div className="px-5 py-12 text-center">
              <Trophy className="mx-auto size-8 text-fg-3" aria-hidden />
              <p className="mt-3 font-medium">{t("ยังไม่มีใครบนกระดานนี้", "Nobody on this board yet")}</p>
              <p className="mt-1 text-sm text-fg-2">
                {board === "battle" ? t("แข่ง Rep Battle แล้วเปิดให้แสดงชื่อ เพื่อเป็นคนแรก", "Play a Rep Battle and opt in to be the first.") : t("ทำเควสให้ครบเพื่อเริ่มสตรีค", "Complete the daily quest to start a streak.")}
              </p>
            </div>
          )}

          {view.status === "ready" && view.rows.length > 0 && (
            <ol className="mt-3 divide-y divide-line">
              {view.rows.map((r, i) => (
                <li
                  key={`${r.rank}-${r.name}-${i}`}
                  className={cx("flex items-center gap-4 px-5 py-3", r.me && "bg-surface-2")}
                  style={r.me ? { boxShadow: "inset 3px 0 0 var(--accent)" } : undefined}
                  aria-current={r.me ? "true" : undefined}
                >
                  <span className={cx("tabular font-display w-7 text-center text-lg font-semibold", medal[r.rank - 1] ?? "text-fg-3")}>{r.rank}</span>
                  <span aria-hidden className="grid size-9 place-items-center rounded-full bg-surface-3 font-display text-sm">{r.name.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {r.name}
                    {r.me && <span className="text-fg-2"> · {t("คุณ", "You")}</span>}
                  </span>
                  {board === "battle" && (
                    <span className="hidden sm:inline">
                      <Badge>{t("รายงานเอง", "Self-reported")}</Badge>
                    </span>
                  )}
                  <span className="tabular font-display text-xl font-semibold">
                    {r.score}
                    <span className="ml-1 text-sm font-normal text-fg-2">{unit}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}

          {real && view.status === "ready" && !view.optedIn && (
            <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-sm text-fg-2">
              <EyeOff className="size-4 shrink-0" aria-hidden />
              {t("คุณซ่อนชื่อจากกระดานผู้นำอยู่ — เปิดได้ที่ช่องความเป็นส่วนตัว", "You're hidden from the leaderboard — turn it on under Privacy.")}
            </p>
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
            <p className="mt-3 text-sm text-fg-2">
              {t(`แสดงเฉพาะชื่อที่ใช้แสดง (“${prefs.profile.displayName}”) และคะแนน ไม่มีข้อมูลสุขภาพหรือโปรไฟล์`, `Only your display name (“${prefs.profile.displayName}”) and score are shown — never health or profile data.`)}
            </p>
          </div>
          <div className="card flex items-center gap-3 p-5 text-sm text-fg-2">
            <Flame size={22} animate={false} className="shrink-0" />
            {t("คะแนน Rep Battle ตอนนี้เป็นแบบรายงานเอง (นับด้วยการแตะ) จะยืนยันได้เมื่อมีการนับด้วยกล้องในเฟสสุดท้าย", "Rep Battle scores are self-reported for now (tap counting). Verification arrives with camera counting in the final phase.")}
          </div>
        </aside>
      </div>
    </div>
  );
}
