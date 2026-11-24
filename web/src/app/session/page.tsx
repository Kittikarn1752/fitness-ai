"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, SkipForward, X } from "lucide-react";
import { Flame, RestRing } from "@/components/art";
import { usePlan } from "@/components/quest";
import { Button, ButtonLink, cx, Dialog, Tally } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/lib/catalog";
import { usePlanStore } from "@/lib/plan-store";
import { useQuest } from "@/lib/quest-store";
import { usePrefs } from "@/lib/prefs";
import { confirmSet, finishSession, startSession } from "@/server/session";
import { byId, repsLabel, type Exercise } from "@/mock/exercises";
import { todayDay } from "@/mock/plan";
import { flameState, QUEST_TASKS, STREAK_DAYS } from "@/mock/quests";

type Phase = "work" | "rest" | "done";
type State = {
  ex: number;
  set: number; // 1-based
  phase: Phase;
  restLeft: number;
  restTotal: number;
  holdLeft: number | null; // running hold countdown (timed exercises)
  elapsed: number;
  paused: boolean;
  setsDone: number;
  skipped: number[];
};
const KEY = "fitnessai.prototype.session";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function SessionInner() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { prefs, ready, set: setPrefs, real } = usePrefs();
  const plan = usePlan();
  const planStore = usePlanStore();
  const quest = useQuest();
  const catalog = useCatalog();
  const useServer = real && prefs.signedIn;
  const [serverId, setServerId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState(false);
  const today = todayDay(plan);
  const dayId = params.get("day") ?? today.id;
  const day = plan.find((d) => d.id === dayId) ?? today;
  const list: Exercise[] = useMemo(
    () => (day.exercises.length ? day.exercises : ["glute-bridge", "dead-bug"]).map((id) => catalog.byId(id) ?? byId(id)!).filter(Boolean),
    [day.exercises, catalog],
  );
  const totalSets = list.reduce((a, e) => a + e.sets, 0);

  const fresh: State = { ex: 0, set: 1, phase: "work", restLeft: 0, restTotal: 0, holdLeft: null, elapsed: 0, paused: false, setsDone: 0, skipped: [] };
  const [s, setS] = useState<State>(fresh);
  const [restored, setRestored] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [announce, setAnnounce] = useState("");
  const recorded = useRef(false);

  // Restore an interrupted session (refresh / accidental navigation)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as State & { dayId: string };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved.dayId === dayId && saved.phase !== "done") setS(saved);
      }
    } catch {}
    setRestored(true);
  }, [dayId]);
  useEffect(() => {
    if (!restored) return;
    try {
      if (s.phase === "done") sessionStorage.removeItem(KEY);
      else sessionStorage.setItem(KEY, JSON.stringify({ ...s, dayId }));
    } catch {}
  }, [s, restored, dayId]);

  // Real mode: open (or resume today's) server session for this plan day
  useEffect(() => {
    // wait for the real plan: before it loads, "today" is only a preview guess
    if (!useServer || !restored || serverId || planStore.status !== "ready") return;
    let cancelled = false;
    startSession({ dow: day.dow }).then((res) => {
      if (cancelled) return;
      if (res.ok) setServerId(res.data.id);
      else setSyncError(true);
    });
    return () => {
      cancelled = true;
    };
  }, [useServer, restored, serverId, day.dow, planStore.status]);

  // Ticking clock
  useEffect(() => {
    if (s.paused || s.phase === "done") return;
    const id = window.setInterval(() => {
      setS((p) => {
        if (p.paused || p.phase === "done") return p;
        const n = { ...p, elapsed: p.elapsed + 1 };
        if (p.phase === "rest") n.restLeft = Math.max(0, p.restLeft - 1);
        if (p.holdLeft !== null) n.holdLeft = Math.max(0, p.holdLeft - 1);
        return n;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [s.paused, s.phase]);

  const cur = list[s.ex];
  const nextUp = s.set < cur.sets ? cur : list[s.ex + 1];

  const advance = useCallback(
    (p: State): State => {
      // after a rest (or skip rest) move to the next set / exercise
      const e = list[p.ex];
      if (p.set < e.sets) return { ...p, phase: "work", set: p.set + 1, holdLeft: null };
      if (p.ex < list.length - 1) return { ...p, phase: "work", ex: p.ex + 1, set: 1, holdLeft: null };
      return { ...p, phase: "done", holdLeft: null };
    },
    [list],
  );

  const sRef = useRef(s);
  useEffect(() => {
    sRef.current = s;
  });
  const doneSet = useCallback(() => {
    const p0 = sRef.current;
    const e0 = list[p0.ex];
    if (useServer && serverId && e0) {
      // only confirmed sets are stored; a failed save is surfaced, never guessed
      confirmSet({ sessionId: serverId, exerciseId: e0.id, setNo: p0.set, reps: e0.reps, holdSec: e0.reps === null ? (e0.holdSec ?? 30) : null }).then((r) => {
        if (!r.ok) setSyncError(true);
      });
    }
    setS((p) => {
      const e = list[p.ex];
      const n = { ...p, setsDone: p.setsDone + 1, holdLeft: null };
      const last = p.ex === list.length - 1 && p.set === e.sets;
      if (last) return { ...n, phase: "done" };
      return { ...n, phase: "rest", restLeft: e.restSec, restTotal: e.restSec };
    });
  }, [list, useServer, serverId]);

  // auto-advance when rest ends; auto-complete a hold
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s.phase === "rest" && s.restLeft === 0 && !s.paused) setS((p) => advance(p));
  }, [s.phase, s.restLeft, s.paused, advance]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s.phase === "work" && s.holdLeft === 0) doneSet();
  }, [s.phase, s.holdLeft, doneSet]);

  // announce phase changes for screen readers
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnnounce(
      s.phase === "rest"
        ? t(`พัก ${s.restTotal} วินาที ท่าต่อไป ${nextUp ? t.l(nextUp.name) : ""}`, `Rest ${s.restTotal} seconds. Next: ${nextUp ? t.l(nextUp.name) : ""}`)
        : s.phase === "work"
          ? t(`${t.l(cur.name)} เซ็ต ${s.set} จาก ${cur.sets}`, `${t.l(cur.name)}, set ${s.set} of ${cur.sets}`)
          : t("ออกกำลังกายเสร็จแล้ว", "Workout complete"),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.ex, s.set]);

  // record completion once
  useEffect(() => {
    if (s.phase === "done" && !recorded.current && s.setsDone > 0) {
      recorded.current = true;
      if (useServer && serverId) {
        finishSession({ sessionId: serverId, elapsedS: Math.min(86400, s.elapsed) }).then((r) => {
          if (!r.ok) setSyncError(true);
          planStore.refresh();
          quest.refresh();
        });
      }
      setPrefs({
        questDone: Array.from(new Set([...prefs.questDone, "workout"])),
        completedSessions: prefs.completedSessions + 1,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.setsDone, prefs.questDone, prefs.completedSessions, setPrefs]);

  // keyboard: Space = primary action, P = pause
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("button, input, textarea, dialog")) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (s.phase === "work") {
          if (cur.reps === null && s.holdLeft === null) setS((p) => ({ ...p, holdLeft: cur.holdSec ?? 30 }));
          else doneSet();
        }
        else if (s.phase === "rest") setS((p) => advance(p));
      } else if (e.key.toLowerCase() === "p") setS((p) => ({ ...p, paused: !p.paused }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [s.phase, s.holdLeft, cur, doneSet, advance]);

  if (ready && !prefs.signedIn) {
    return (
      <main id="main" className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="card max-w-md p-8">
          <p className="font-display text-2xl font-semibold">{t("กรุณาเข้าสู่ระบบก่อน", "Please sign in first")}</p>
          <ButtonLink href="/" className="mt-6">{t("ไปหน้าแรก", "Go to the showcase")}</ButtonLink>
        </div>
      </main>
    );
  }

  /* ------------------------------ SUMMARY ------------------------------ */
  if (s.phase === "done") {
    const complete = s.setsDone >= totalSets;
    const doneIds = quest.real ? Array.from(new Set([...quest.done, "workout"])) : prefs.questDone;
    const lit = quest.real ? quest.flame === "lit" || QUEST_TASKS.every((q) => doneIds.includes(q.id)) : flameState(prefs.questDone) === "lit";
    const questLeft = QUEST_TASKS.filter((q) => !doneIds.includes(q.id)).length;
    const streakShown = quest.real ? Math.max(quest.streak, lit ? 1 : 0) : STREAK_DAYS + 1;
    const moves = Math.max(0, Math.min(s.ex + 1, list.length) - s.skipped.length);
    return (
      <main id="main" className="grain relative isolate grid min-h-dvh place-items-center px-4 py-10">
        <div aria-hidden className="spotlight absolute inset-0 -z-10" />
        <div className="rise w-full max-w-lg text-center">
          <Flame size={88} className="mx-auto" state={lit ? "lit" : "ember"} />
          <h1 className="font-display mt-6 text-4xl font-semibold sm:text-5xl">
            {complete ? t("เยี่ยมมาก! ครบทุกเซ็ต", "Brilliant — every set done!") : t("จบแล้ว ทำได้ดีมาก", "Session ended — nice work")}
          </h1>
          <p className="mt-3 text-fg-2">
            {lit
              ? t(`ไฟของวันนี้ลุกแล้ว · สตรีค ${streakShown} วัน`, `Today's flame is lit · ${streakShown}-day streak`)
              : t(`เควสออกกำลังกายเสร็จแล้ว · เหลืออีก ${questLeft} ข้อเพื่อจุดไฟวันนี้`, `Workout quest done · ${questLeft} more to light today's flame`)}
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-3">
            {[
              [t("เวลา", "Time"), fmt(s.elapsed)],
              [t("เซ็ต", "Sets"), `${s.setsDone}/${totalSets}`],
              [t("ท่า", "Moves"), `${moves}/${list.length}`],
            ].map(([k, v]) => (
              <div key={k} className="card p-4">
                <dt className="text-xs text-fg-2">{k}</dt>
                <dd className="tabular font-display mt-1 text-2xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-fg-3">{t("บันทึกเฉพาะเซ็ตที่คุณกดยืนยัน ไม่มีการเดาจำนวนครั้ง", "Only sets you confirmed are recorded — reps are never guessed.")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href="/home" size="lg">{t("กลับหน้าหลัก", "Back to home")}</ButtonLink>
            <ButtonLink href="/challenges" size="lg" variant="secondary">{t("ดูเควสและสตรีค", "See quests & streak")}</ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  const holdMode = cur.reps === null;
  const progressIdx = list.slice(0, s.ex).reduce((a, e) => a + e.sets, 0) + (s.set - 1);

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <p aria-live="polite" className="sr-only">{announce}</p>
      {syncError && (
        <p role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-full border border-warning/40 bg-surface-1/95 px-4 py-2 text-center text-sm text-warning shadow-2xl backdrop-blur">
          {t("บันทึกบางส่วนไม่สำเร็จ — เซ็ตที่ยืนยันแล้วบนเครื่องยังอยู่ ลองใหม่เมื่อออนไลน์", "Some progress couldn't be saved — your confirmed sets are kept on this device.")}
        </p>
      )}
      {/* phase-reactive light: warm key light while working, cool calm light while resting */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 -z-10">
        <div className={cx("absolute inset-0 transition-opacity duration-1000", s.phase === "work" ? "opacity-100" : "opacity-0")} style={{ background: "radial-gradient(60% 65% at 30% 40%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)" }} />
        <div className={cx("absolute inset-0 transition-opacity duration-1000", s.phase === "rest" ? "opacity-100" : "opacity-0")} style={{ background: "radial-gradient(60% 65% at 65% 45%, color-mix(in srgb, var(--accent-2) 16%, transparent), transparent 70%)" }} />
        <div className="vignette absolute inset-0" />
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          <Button variant="ghost" size="sm" onClick={() => setConfirmEnd(true)} aria-label={t("จบการออกกำลังกาย", "End workout")}>
            <X className="size-5" aria-hidden />
            <span className="hidden sm:inline">{t("จบ", "End")}</span>
          </Button>
          <div className="text-center">
            <p className="hidden text-xs text-fg-2 sm:block">{t.l(day.title)}</p>
            <p className={cx("tabular font-display text-2xl font-semibold leading-none", !s.paused && "text-fg")} role="timer" aria-label={t("เวลาที่ใช้", "Elapsed time")}>
              {fmt(s.elapsed)}
            </p>
          </div>
          <Button
            variant="quiet"
            size="sm"
            onClick={() => setS((p) => ({ ...p, paused: !p.paused }))}
            aria-label={s.paused ? t("เล่นต่อ", "Resume") : t("หยุดชั่วคราว", "Pause")}
          >
            {s.paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
            <span className="hidden sm:inline">{s.paused ? t("เล่นต่อ", "Resume") : t("พัก", "Pause")}</span>
          </Button>
        </div>
        <div className="mx-auto max-w-[1280px] px-4 pb-3 sm:px-6">
          <Tally total={totalSets} done={s.setsDone} current={progressIdx} label={t("ความคืบหน้า", "Progress")} height="h-1.5" />
        </div>
      </header>

      <main id="main" className="mx-auto grid w-full max-w-[1280px] flex-1 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-8">
        {s.phase === "work" ? (
          <>
            <div className="card relative overflow-hidden p-2 sm:p-3">
              <ExerciseVisual e={cur} mode="loop" playing={!s.paused} map className="aspect-[4/3] [filter:drop-shadow(0_0_22px_color-mix(in_srgb,var(--accent)_25%,transparent))]" />
              <span className="absolute left-5 top-5 rounded-full bg-[var(--art-line)] px-3 py-1 text-xs font-semibold text-[var(--art-bg)]">
                {t(`ท่าที่ ${s.ex + 1} จาก ${list.length}`, `Exercise ${s.ex + 1} of ${list.length}`)}
              </span>
            </div>
            <section className="flex flex-col gap-5" aria-labelledby="ex-h">
              <div>
                <h1 id="ex-h" className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{t.l(cur.name)}</h1>
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-fg-2">{t(`เซ็ต ${s.set} จาก ${cur.sets}`, `Set ${s.set} of ${cur.sets}`)}</span>
                  <span className="flex gap-1">
                    {Array.from({ length: cur.sets }).map((_, i) => (
                      <span key={i} className={cx("size-2.5 rounded-full", i < s.set - 1 ? "bg-accent" : i === s.set - 1 ? "border-2 border-accent" : "bg-surface-3")} />
                    ))}
                  </span>
                </div>
              </div>
              {holdMode ? (
                <div className="flex items-center gap-6">
                  <RestRing remaining={s.holdLeft ?? cur.holdSec ?? 30} total={cur.holdSec ?? 30} size={180} label={t("ค้างไว้", "Hold")} live={s.holdLeft !== null && !s.paused} />
                </div>
              ) : (
                <p className="tabular font-display text-8xl font-semibold leading-none sm:text-9xl">
                  <span className="text-molten">{cur.reps}</span>
                  <span className="ml-3 text-2xl font-normal text-fg-2">{cur.perSide ? t("ครั้ง/ข้าง", "each side") : t("ครั้ง", "reps")}</span>
                </p>
              )}
              <p className="rounded-[var(--radius-btn)] bg-accent-soft px-4 py-3">{t.l(cur.cue)}</p>
              <div className="mt-auto space-y-2">
                {holdMode && s.holdLeft === null ? (
                  <Button size="xl" className="h-[68px] w-full text-lg" onClick={() => setS((p) => ({ ...p, holdLeft: cur.holdSec ?? 30 }))}>
                    {t("เริ่มจับเวลา", "Start hold")}
                  </Button>
                ) : (
                  <Button size="xl" className="h-[68px] w-full text-lg" onClick={doneSet}>
                    {t("เสร็จเซ็ตนี้", "Done set")}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setS((p) => (p.ex < list.length - 1 ? { ...p, ex: p.ex + 1, set: 1, holdLeft: null, skipped: [...p.skipped, p.ex] } : { ...p, phase: "done", skipped: [...p.skipped, p.ex] }))}
                >
                  <SkipForward className="size-4" aria-hidden /> {t("ข้ามท่านี้", "Skip exercise")}
                </Button>
                <p className="hidden text-center text-xs text-fg-3 lg:block">{t("คีย์ลัด: Space = ยืนยัน · P = หยุดชั่วคราว", "Shortcuts: Space = confirm · P = pause")}</p>
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="flex flex-col items-center gap-6 lg:order-2" aria-labelledby="rest-h">
              <h1 id="rest-h" className="sr-only">{t("ช่วงพัก", "Rest")}</h1>
              <RestRing remaining={s.restLeft} total={s.restTotal} size={260} label={s.paused ? t("หยุดชั่วคราว", "Paused") : t("พัก", "Rest")} live={!s.paused} />
              <div className="grid w-full max-w-sm grid-cols-2 gap-3">
                <Button variant="secondary" size="xl" className="h-[68px] text-lg" onClick={() => setS((p) => ({ ...p, restLeft: p.restLeft + 20, restTotal: p.restTotal + 20 }))}>
                  +20s
                </Button>
                <Button size="xl" className="h-[68px] text-lg" onClick={() => setS((p) => advance(p))}>
                  {t("ข้ามการพัก", "Skip rest")}
                </Button>
              </div>
            </section>
            {nextUp && (
              <section className="card p-4 lg:order-1" aria-labelledby="next-h">
                <p id="next-h" className="eyebrow mb-3">{t("ถัดไป", "Up next")}</p>
                <div className="grid items-center gap-4 sm:grid-cols-[1fr_1fr] lg:grid-cols-1">
                  <ExerciseVisual e={nextUp} mode="loop" map className="aspect-[5/4]" />
                  <div>
                    <p className="font-display text-2xl font-semibold">{t.l(nextUp.name)}</p>
                    <p className="tabular mt-1 text-fg-2">
                      {nextUp === cur ? t(`เซ็ต ${s.set + 1} จาก ${cur.sets}`, `Set ${s.set + 1} of ${cur.sets}`) : t(`เซ็ต 1 จาก ${nextUp.sets}`, `Set 1 of ${nextUp.sets}`)} · {repsLabel(nextUp, t)}
                    </p>
                    <p className="mt-3 text-fg-2">{t.l(nextUp.cue)}</p>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Queue (desktop) */}
      <footer className="hidden border-t border-line lg:block">
        <ol className="mx-auto flex max-w-[1280px] gap-3 overflow-x-auto px-6 py-4">
          {list.map((e, i) => (
            <li key={e.id} className={cx("flex min-w-[200px] items-center gap-3 rounded-[var(--radius-btn)] border p-2 pr-4", i === s.ex ? "border-accent bg-accent-soft" : "border-line", i < s.ex && "opacity-50")}>
              <ExerciseVisual e={e} mode="ghost" className="h-11 w-14 !rounded-[10px]" />
              <span className="text-sm">
                <span className="block font-medium leading-tight">{t.l(e.name).replace(/\s*\(.*\)/, "")}</span>
                <span className="tabular text-fg-2">{e.sets} × {repsLabel(e, t)}</span>
              </span>
            </li>
          ))}
        </ol>
      </footer>

      <Dialog
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        title={t("จบการออกกำลังกาย?", "End this workout?")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmEnd(false)}>{t("ทำต่อ", "Keep going")}</Button>
            {s.setsDone === 0 ? (
              <Button
                variant="secondary"
                onClick={() => {
                  try { sessionStorage.removeItem(KEY); } catch {}
                  if (useServer && serverId) void finishSession({ sessionId: serverId, elapsedS: Math.min(86400, s.elapsed) });
                  router.push("/home");
                }}
              >
                {t("ออกโดยไม่บันทึก", "Leave without saving")}
              </Button>
            ) : (
              <Button onClick={() => { setConfirmEnd(false); setS((p) => ({ ...p, phase: "done" })); }}>
                {t("จบและบันทึก", "End and save")}
              </Button>
            )}
          </>
        }
      >
        <p>
          {s.setsDone === 0
            ? t("ยังไม่มีเซ็ตที่ยืนยัน จึงไม่มีอะไรถูกบันทึก", "No sets confirmed yet, so nothing will be saved.")
            : t(`บันทึกแล้ว ${s.setsDone} เซ็ต คุณสามารถจบตอนนี้ได้`, `${s.setsDone} sets confirmed. You can finish now.`)}
        </p>
      </Dialog>
      <Link href="/home" className="sr-only">{t("กลับหน้าหลัก", "Back to home")}</Link>
    </div>
  );
}

export default function SessionPage() {
  return (
    <Suspense>
      <SessionInner />
    </Suspense>
  );
}
