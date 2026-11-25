"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Grid3x3, Hand, Hourglass, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { CameraPanel, useCameraCounter } from "@/components/camera-counter";
import { ChallengesNav } from "@/components/challenges-nav";
import { RestRing } from "@/components/art";
import { Badge, Button, ButtonLink, Chip, cx, ProtoNote } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { BATTLE_DURATIONS, BATTLE_MOVES, boardKey, maxReps, type BattleDuration, type BattleMove } from "@/lib/battle";
import { useT, type L } from "@/lib/i18n";
import type { Kind } from "@/lib/pose/rep-rules";
import { loadSoundOn, saveSoundOn, sfx, unlockAudio } from "@/lib/sound";
import { usePrefs } from "@/lib/prefs";
import { byId } from "@/mock/exercises";
import { getMyBattleBests, saveBattle } from "@/server/battle";

/** Demo-mode sample bests (no Supabase configured). */
const DEMO_BEST: Record<string, number> = { "goblet-squat": 31, "push-up": 14, "biceps-curl": 26, "glute-bridge": 28 };

type Phase = "setup" | "countdown" | "live" | "result";
type Mode = "tap" | "camera";

/** Moves the camera can count (rules in lib/pose/rep-rules.ts, R-01). Glute bridge: tap only for now. */
const CAMERA_KIND: Partial<Record<BattleMove, Kind>> = { "goblet-squat": "squat", "push-up": "pushup", "biceps-curl": "curl" };
type Save = { state: "idle" | "saving" | "saved" | "error" | "too_soon" | "zero"; previousBest?: number };

const SAVE_MSG: Partial<Record<Save["state"], L>> = {
  saving: { th: "กำลังบันทึกคะแนน…", en: "Saving your score…" },
  error: { th: "บันทึกคะแนนไม่สำเร็จ ลองอีกรอบได้", en: "Couldn't save the score. Try another round." },
  too_soon: { th: "เร็วเกินไปนิด รอสักครู่แล้วค่อยแข่งรอบใหม่ (รอบนี้ไม่ถูกบันทึก)", en: "A bit too quick — wait a moment before the next round (this one wasn't saved)." },
  zero: { th: "ยังไม่มีครั้งที่นับ รอบนี้ไม่บันทึก", en: "No reps counted, so this round isn't saved." },
};

export default function RepBattlePage() {
  const t = useT();
  const { real, synced } = usePrefs();
  const [move, setMove] = useState<BattleMove>(BATTLE_MOVES[0]);
  const [secs, setSecs] = useState<BattleDuration>(60);
  const [phase, setPhase] = useState<Phase>("setup");
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(60);
  const [reps, setReps] = useState(0);
  const [bests, setBests] = useState<Record<string, number>>({});
  const [save, setSave] = useState<Save>({ state: "idle" });
  const [mode, setMode] = useState<Mode>("tap");
  const [countedBy, setCountedBy] = useState<Mode>("tap");
  const savedRound = useRef(0);
  const round = useRef(0);
  const e = byId(move)!;
  const kind = CAMERA_KIND[move] ?? null;
  const camOn = mode === "camera" && !!kind;
  const { videoRef, canvasRef, status: camStatus, unclear, start: camStart, stop: camStop } = useCameraCounter(
    camOn ? kind : null,
    camOn && phase === "live",
    (n) => setReps(Math.min(n, maxReps(secs))),
  );
  const chooseMode = (m: Mode) => {
    if (m === "tap") camStop();
    setMode(m);
  };

  // full-screen camera view: opens when the camera is ready (also shows the final score).
  // "Exit" ends camera mode: cancels a running round (nothing saved) AND turns the camera off
  // (owner, 2026-11-25: exiting must release the camera, not keep it running in a corner).
  const [fullView, setFullView] = useState(true);
  const immersive = camOn && (camStatus === "ready" || camStatus === "loading") && fullView;
  const exitFull = useCallback(() => {
    if (phase === "countdown" || phase === "live") {
      setPhase("setup"); // cancel the round: the save effect only runs on "result", so nothing is saved
      setReps(0);
    }
    setFullView(false);
    camStop(); // stops every camera track → the browser's camera indicator goes off
  }, [phase, camStop]);
  const openCamera = () => {
    setFullView(true);
    void camStart();
  };
  useEffect(() => {
    if (!immersive) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && exitFull();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [immersive, exitFull]);

  // sound effects (synthesized; muted state remembered on this device)
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSoundOn(loadSoundOn());
  }, []);
  const toggleSound = () => {
    unlockAudio();
    setSoundOn((on) => {
      saveSoundOn(!on);
      return !on;
    });
  };
  const prevPhase = useRef<Phase>("setup");
  const prevReps = useRef(0);
  useEffect(() => {
    const was = prevPhase.current;
    prevPhase.current = phase;
    if (!soundOn) return;
    if (phase === "countdown" && count > 0) sfx.tick();
    if (phase === "live" && was === "countdown") sfx.go();
    else if (phase === "live" && left > 0 && left <= 3) sfx.tick();
    if (phase === "result" && was === "live") sfx.end();
  }, [phase, count, left, soundOn]);
  useEffect(() => {
    if (phase === "live" && reps > prevReps.current) {
      if (soundOn) sfx.rep();
      // vibrate only after a real tap on the page (browsers block it otherwise)
      if (countedBy === "camera" && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(30);
    }
    prevReps.current = reps;
  }, [reps, phase, soundOn, countedBy]);

  // real mode: personal bests come from the server
  useEffect(() => {
    if (!real || !synced) return;
    getMyBattleBests().then((r) => r.ok && setBests(r.data));
  }, [real, synced]);
  const best = real ? (bests[boardKey(move, secs)] ?? 0) : DEMO_BEST[move];
  // compare the finished round with the best from BEFORE it was saved
  const before = real ? (save.previousBest ?? best) : best;

  // save once per finished round (real mode)
  useEffect(() => {
    if (phase !== "result" || !real || savedRound.current === round.current) return;
    savedRound.current = round.current;
    if (reps === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSave({ state: "zero" });
      return;
    }
    setSave({ state: "saving" });
    saveBattle({ exercise: move, duration: secs, reps }).then((r) => {
      if (!r.ok) return setSave({ state: r.error === "too_soon" ? "too_soon" : "error" });
      setSave({ state: "saved", previousBest: r.data.previousBest });
      setBests((b) => ({ ...b, [boardKey(move, secs)]: Math.max(b[boardKey(move, secs)] ?? 0, reps) }));
    });
  }, [phase, real, reps, move, secs]);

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

  const start = () => {
    unlockAudio(); // browsers allow sound only after a tap
    setFullView(true);
    round.current += 1;
    setCountedBy(camOn ? "camera" : "tap");
    setSave({ state: "idle" });
    setReps(0);
    setCount(3);
    setPhase("countdown");
  };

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
                  {BATTLE_MOVES.map((id) => {
                    const x = byId(id)!;
                    return (
                      <button key={id} aria-pressed={move === id} onClick={() => setMove(id)} className={cx("rounded-[var(--radius-card)] border p-2 text-left transition-colors", move === id ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-2")}>
                        <ExerciseVisual e={x} mode="ghost" className="aspect-[5/4] !rounded-[10px]" />
                        <span className="mt-2 block text-sm font-medium leading-tight">{t.l(x.name).replace(/\s*\(.*\)/, "")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="mb-3 font-medium">{t("เวลา", "Time limit")}</p>
                <div className="flex gap-2">
                  {BATTLE_DURATIONS.map((n) => (
                    <Chip key={n} selected={secs === n} onClick={() => setSecs(n)}>{n} {t("วินาที", "sec")}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-3 font-medium">{t("วิธีนับ", "How to count")}</p>
                <div className="flex flex-wrap gap-2">
                  <Chip selected={mode === "tap"} onClick={() => chooseMode("tap")} icon={<Hand className="size-4" aria-hidden />}>{t("แตะนับเอง", "Tap to count")}</Chip>
                  <Chip selected={mode === "camera"} onClick={() => chooseMode("camera")} icon={<Camera className="size-4" aria-hidden />}>{t("นับด้วยกล้อง (ทดลอง)", "Camera count (beta)")}</Chip>
                  <Chip selected={soundOn} onClick={toggleSound} icon={soundOn ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}>{soundOn ? t("เสียงเปิด", "Sound on") : t("เสียงปิด", "Sound off")}</Chip>
                </div>
                {mode === "camera" && !kind && (
                  <p className="mt-3 text-sm text-fg-2">{t("ท่านี้ยังนับด้วยกล้องไม่ได้ — ใช้การแตะนับ หรือเลือกสควอท วิดพื้น หรือม้วนแขน", "The camera can't count this move yet — tap to count, or pick squat, push-up or curl.")}</p>
                )}
              </div>
            </div>
          )}

          {camOn && kind && (
            <div className={cx("mt-6", phase === "countdown" && "opacity-90")}>
              <CameraPanel kind={kind} status={camStatus} unclear={unclear} videoRef={videoRef} canvasRef={canvasRef} onStart={openCamera} onStop={exitFull} immersive={immersive}>
                <div className="pointer-events-none absolute inset-0 flex flex-col text-white">
                  <div className="pointer-events-auto flex items-start justify-between gap-3 bg-gradient-to-b from-black/75 to-transparent px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-semibold">{t.l(e.name).replace(/\s*\(.*\)/, "")}</p>
                      <p className="text-sm text-white/80">{secs} {t("วินาที", "sec")} · {t("นับด้วยกล้อง", "camera count")}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? t("ปิดเสียง", "Mute") : t("เปิดเสียง", "Unmute")} className="grid size-11 place-items-center rounded-full bg-black/50 hover:bg-black/70">
                        {soundOn ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
                      </button>
                      <button
                        type="button"
                        onClick={exitFull}
                        className="flex h-11 items-center gap-1.5 rounded-full bg-black/50 px-4 text-sm font-medium hover:bg-black/70"
                        aria-label={phase === "countdown" || phase === "live" ? t("ออก (ยกเลิกรอบนี้ ไม่บันทึกคะแนน)", "Exit (cancel this round, not saved)") : t("ออกจากโหมดกล้อง", "Exit camera mode")}
                      >
                        <X className="size-5" aria-hidden /> {t("ออก", "Exit")}
                      </button>
                    </div>
                  </div>
                  {/* count + hint sit at the top so the middle of the screen (your body) stays visible */}
                  <div className="px-4 text-center" aria-live="polite">
                    {phase === "setup" && (
                      <p className="mx-auto max-w-xs rounded-2xl bg-black/55 px-4 py-2.5 text-sm">{t("ยืนในท่าเตรียมให้กล้องเห็นทั้งตัว แล้วกดเริ่ม", "Get into the start position with your whole body in view, then press Start")}</p>
                    )}
                    {phase === "result" && (
                      <div className="mx-auto max-w-sm rounded-3xl bg-black/60 px-5 py-4 backdrop-blur-sm">
                        <p className="text-sm text-white/80">{t("หมดเวลา! คะแนนรอบนี้", "Time! Your score")}</p>
                        <p className="tabular font-display text-7xl font-semibold leading-none">
                          {reps}
                          <span className="ml-2 align-middle text-lg font-normal text-white/85">{t("ครั้ง", "reps")}</span>
                        </p>
                        {(!real || save.state === "saved") && reps > 0 && (
                          <p className="mt-2 text-base font-medium text-accent">
                            {reps > before ? t("สถิติใหม่!", "New personal best!") : t(`อีก ${before - reps + 1} ครั้งจะทำลายสถิติ`, `${before - reps + 1} more to beat your best`)}
                          </p>
                        )}
                        {real && SAVE_MSG[save.state] && <p className="mt-1 text-sm text-white/85" role="status">{t.l(SAVE_MSG[save.state]!)}</p>}
                      </div>
                    )}
                    {phase === "live" && (
                      <p className="tabular font-display text-[22vw] font-semibold leading-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)] sm:text-[128px]">
                        {reps}
                        <span className="ml-2 align-middle text-lg font-normal text-white/85">{t("ครั้ง", "reps")}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    {phase === "countdown" && (
                      <p className="tabular font-display text-[38vw] font-semibold leading-none text-accent drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)] sm:text-[220px]">{Math.max(count, 1)}</p>
                    )}
                  </div>
                  <div className="pointer-events-auto bg-gradient-to-t from-black/75 to-transparent px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-12">
                    {phase === "setup" && (
                      <Button size="xl" className="w-full" onClick={start}>{t("เริ่มแข่ง", "Start battle")}</Button>
                    )}
                    {phase === "result" && (
                      <div className="grid grid-cols-2 gap-3">
                        <Button size="lg" onClick={start} disabled={save.state === "saving"}><RotateCcw className="size-5" aria-hidden /> {t("อีกรอบ", "Again")}</Button>
                        <Button size="lg" variant="secondary" onClick={exitFull}>{t("ออก", "Exit")}</Button>
                      </div>
                    )}
                    {phase === "live" && (
                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm text-white/80">{t("เวลาที่เหลือ", "Time left")}</span>
                          <span className={cx("tabular font-display text-3xl font-semibold", left <= 3 && "text-accent")}>{left}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuemin={0} aria-valuemax={secs} aria-valuenow={left} aria-label={t("เวลาที่เหลือ", "Time left")}>
                          <div className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear motion-reduce:transition-none" style={{ width: `${(left / secs) * 100}%` }} />
                        </div>
                        <button type="button" onClick={() => chooseMode("tap")} className="w-full text-center text-sm text-white/85 underline underline-offset-4">
                          {t("กล้องนับไม่ได้? สลับไปแตะนับเอง", "Camera not counting? Switch to tapping")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </CameraPanel>
              {phase === "setup" && camStatus === "ready" && (
                <p className="mt-2 text-sm text-fg-2">{t("เริ่มจากท่ายืดสุด (ยืนตรง / แขนตรง) กล้องจะเริ่มนับเมื่อเห็นท่าเตรียม", "Start in the extended position (standing tall / arms straight) — counting starts once the camera sees it.")}</p>
              )}
            </div>
          )}

          {phase === "setup" && (
            <div className="mt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-fg-2">
                  {best > 0
                    ? t(`สถิติของคุณ (${secs} วิ): ${best} ครั้ง`, `Your best (${secs}s): ${best} reps`)
                    : t("ยังไม่มีสถิติสำหรับท่านี้ — รอบแรกคือสถิติแรก!", "No record yet for this one — your first round sets it!")}
                </p>
                <Button size="xl" onClick={start} disabled={camOn && camStatus !== "ready"}>{t("เริ่มแข่ง", "Start battle")}</Button>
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
                {camOn ? (
                  <button type="button" onClick={() => chooseMode("tap")} className="mt-4 text-sm text-fg-2 underline underline-offset-4 hover:text-fg">
                    {t("กล้องนับไม่ได้? สลับไปแตะนับเอง", "Camera not counting? Switch to tapping")}
                  </button>
                ) : (
                  <button
                    onClick={() => setReps((r) => Math.min(r + 1, maxReps(secs)))}
                    className="live-glow mt-6 grid size-36 place-items-center justify-self-center rounded-full bg-hot font-display text-lg font-semibold text-on-accent transition-transform active:scale-95 mx-auto"
                  >
                    {t("แตะทุกครั้ง", "Tap each rep")}
                  </button>
                )}
              </div>
            </div>
          )}

          {phase === "result" && (
            <div className="mt-8 text-center">
              <p className="text-fg-2">
                {t.l(e.name)} · {secs} {t("วินาที", "sec")} · {countedBy === "camera" ? t("นับด้วยกล้อง", "camera-counted") : t("แตะนับเอง", "tap-counted")}
              </p>
              <p className="tabular font-display mt-2 text-[110px] font-semibold leading-none">{reps}</p>
              {(!real || save.state === "saved") && reps > 0 && (
                <p className="mt-2 text-lg">
                  {reps > before ? t("สถิติใหม่!", "New personal best!") : t(`อีก ${before - reps + 1} ครั้งจะทำลายสถิติ`, `${before - reps + 1} more to beat your best`)}
                </p>
              )}
              {real && SAVE_MSG[save.state] && (
                <p className={cx("mt-2", save.state === "saving" ? "text-fg-2" : "text-fg")} role="status">{t.l(SAVE_MSG[save.state]!)}</p>
              )}
              {real && save.state === "saved" && (
                <p className="mt-1 text-sm text-fg-3">{t("บันทึกแล้ว · คะแนนแบบรายงานเอง", "Saved · self-reported score")}</p>
              )}
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button size="lg" onClick={start} disabled={save.state === "saving"}><RotateCcw className="size-5" aria-hidden /> {t("อีกรอบ", "Again")}</Button>
                <Button size="lg" variant="secondary" onClick={() => setPhase("setup")}>{t("เปลี่ยนท่า", "Change move")}</Button>
                <ButtonLink size="lg" variant="ghost" href="/challenges/leaderboard">{t("ดูกระดานผู้นำ", "Leaderboard")}</ButtonLink>
              </div>
            </div>
          )}
          <ProtoNote className="mt-8">
            {t("นับด้วยการแตะ หรือกล้อง (ทดลอง ประมวลผลในเครื่อง ไม่บันทึกภาพ) คะแนนยังติดป้าย “รายงานเอง” เพราะเซิร์ฟเวอร์ตรวจสอบภาพไม่ได้", "Count by tapping or with the camera (beta, on-device, no images saved). Scores stay “self-reported” because the server can't verify them.")}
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
