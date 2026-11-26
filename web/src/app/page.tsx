"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, Check, CircleCheck, EyeOff, HeartPulse, LockKeyhole, MessageCircle, Salad, ShieldCheck, Swords, Video } from "lucide-react";
import { CoachMark, Flame, RestRing, Wordmark, type FlameState } from "@/components/art";
import { CountUp, Embers, Reveal, ScrollLitText, SmoothScroll, SpotlightCard, WordReveal } from "@/components/cinema";
import { LangToggle } from "@/components/shell";
import { GoogleButton } from "@/components/signin";
import { cx, Tally } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { useT } from "@/lib/i18n";
import { usePrefs, type ThemeId } from "@/lib/prefs";
import { byId, EXERCISES, GROUP_LABEL, LEVEL_LABEL } from "@/mock/exercises";

const shortName = (s: string) => s.replace(/\s*\(.*\)/, "");
const EASE = [0.2, 0.8, 0.2, 1] as const;

/* ================================================================== */
/* Shared bits                                                          */
/* ================================================================== */
function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("relative rounded-[46px] bg-[#050506] p-[10px] shadow-[0_50px_140px_-30px_rgb(0_0_0/0.85),0_0_0_1px_rgb(255_255_255/0.08)]", className)}>
      <div className="relative h-full overflow-hidden rounded-[36px] bg-bg">
        <div aria-hidden className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#050506]" />
        {children}
      </div>
    </div>
  );
}

function Hud({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("absolute rounded-[16px] border border-line bg-surface-1/75 px-3.5 py-2.5 text-xs shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md", className)}>{children}</div>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-3">
      <span className="h-px w-8 bg-accent" aria-hidden />
      {children}
    </p>
  );
}

/* ================================================================== */
/* Nav                                                                  */
/* ================================================================== */
function Nav() {
  const t = useT();
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 40));
  return (
    <header className={cx("fixed inset-x-0 top-0 z-40 transition-colors duration-500", solid ? "border-b border-line/70 bg-bg/70 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Wordmark />
        <nav aria-label={t("ส่วนต่าง ๆ", "Sections")} className="hidden items-center gap-8 text-[15px] text-fg-2 lg:flex">
          <a href="#how" className="hover:text-fg">{t("วิธีใช้งาน", "How it works")}</a>
          <a href="#reel" className="hover:text-fg">{t("ท่าออกกำลังกาย", "Exercises")}</a>
          <a href="#flame" className="hover:text-fg">{t("เปลวไฟ", "The flame")}</a>
          <a href="#themes" className="hover:text-fg">{t("ธีม", "Themes")}</a>
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <span className="hidden sm:block">
            <GoogleButton size="sm" variant="secondary" label={t("เข้าสู่ระบบ", "Sign in")} />
          </span>
        </div>
      </div>
    </header>
  );
}

/* ================================================================== */
/* Act 1 — Hero                                                         */
/* ================================================================== */
function Hero() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const textBlur = useTransform(scrollYProgress, [0, 0.7], ["blur(0px)", "blur(12px)"]);
  const figScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const figY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const light = useTransform(scrollYProgress, [0, 1], [0.7, 1]);
  const goblet = byId("goblet-squat")!;

  return (
    <section ref={ref} className="grain relative isolate overflow-hidden pt-16">
      <motion.div aria-hidden style={reduced ? undefined : { opacity: light }} className="spotlight absolute inset-0 -z-10" />
      <div aria-hidden className="light-beam absolute -right-[12%] -top-[25%] -z-10 h-[150%] w-[95%]" />
      <Embers />
      <div aria-hidden className="vignette absolute inset-0 -z-10" />

      <div className="mx-auto grid min-h-[calc(100svh-64px)] max-w-[1280px] items-center gap-4 px-4 pb-16 sm:px-6 lg:grid-cols-[1.08fr_1fr] lg:px-8">
        <motion.div style={reduced ? undefined : { y: textY, opacity: textOpacity, filter: textBlur }} className="relative z-10 pt-8 lg:pt-0">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-1/60 px-3.5 py-1.5 text-sm text-fg-2 backdrop-blur">
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]" />
              {t("โค้ชออกกำลังกายส่วนตัว สำหรับมือใหม่", "A personal training coach for beginners")}
            </p>
          </Reveal>
          <h1 className="font-display mt-7 text-[58px] font-semibold leading-[1.08] tracking-tight sm:text-[88px] lg:text-[108px]">
            <WordReveal text={t("เริ่มให้ดี", "Start strong.")} locale={t.locale} />
            <br />
            <span className="inline-block text-accent [filter:drop-shadow(0_0_36px_color-mix(in_srgb,var(--accent)_50%,transparent))]">
              <WordReveal text={t("จุดไฟให้ติด", "Stay lit.")} locale={t.locale} delay={0.25} />
            </span>
          </h1>
          <Reveal delay={0.5}>
            <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-fg-2 sm:text-xl">
              {t(
                "แผนที่ออกแบบมาเพื่อคุณ ตัวจับเวลาที่พาทำทีละจังหวะ และเปลวไฟประจำวันที่ทำให้อยากกลับมาอีก",
                "A plan made for you, a timer that guides every rep, and a daily flame that makes you want to come back.",
              )}
            </p>
          </Reveal>
          <Reveal delay={0.65}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <GoogleButton size="xl" />
              <a href="#how" className="inline-flex h-16 items-center justify-center gap-2 rounded-full px-6 text-fg-2 hover:text-fg">
                {t("ดูว่าทำงานอย่างไร", "See how it works")}
                <ArrowDown className="size-4" aria-hidden />
              </a>
            </div>
          </Reveal>
        </motion.div>

        {/* The athlete, lit like a film still */}
        <motion.div style={reduced ? undefined : { scale: figScale, y: figY }} className="relative mx-auto aspect-[4/5] w-full max-w-[560px]" aria-hidden>
          <div className="absolute inset-x-[8%] bottom-[5%] h-[12%] rounded-[50%] bg-accent/30 blur-3xl" />
          <div className="absolute inset-[6%] rounded-full border border-line/60" />
          <div className="absolute inset-[18%] rounded-full border border-dashed border-line/50" />
          <ExerciseVisual e={goblet} mode="loop" stage={false} className="!bg-transparent h-full w-full [filter:drop-shadow(0_0_28px_color-mix(in_srgb,var(--accent)_40%,transparent))]" />
          <Hud className="left-0 top-[14%] hidden sm:block">
            <p className="text-fg-3">{t("เซ็ต", "Set")} 2 / 3</p>
            <p className="font-display text-base text-fg">10 {t("ครั้ง", "reps")}</p>
          </Hud>
          <Hud className="right-0 top-[40%] hidden items-center gap-3 sm:flex">
            <RestRing remaining={45} total={60} size={64} label="" live={false} />
            <p className="text-fg-2">{t("พัก", "Rest")}</p>
          </Hud>
          <Hud className="bottom-[16%] left-[4%] flex items-center gap-2">
            <Flame size={22} />
            <span className="tabular font-display text-lg text-fg">12</span>
            <span className="text-fg-3">{t("วันติดต่อกัน", "day streak")}</span>
          </Hud>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 hidden justify-center lg:flex" aria-hidden>
        <span className="flex flex-col items-center gap-2 text-xs text-fg-3">
          {t("เลื่อนลง", "Scroll")}
          <span className="relative h-10 w-px overflow-hidden bg-line">
            <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-accent" />
          </span>
        </span>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 2 — Manifesto (lights up word by word)                           */
/* ================================================================== */
function Manifesto() {
  const t = useT();
  return (
    <section className="mx-auto max-w-[1100px] px-4 py-32 sm:px-6 sm:py-48 lg:px-8">
      <Reveal>
        <Eyebrow>{t("ปรัชญาของเรา", "Our belief")}</Eyebrow>
      </Reveal>
      <ScrollLitText
        locale={t.locale}
        className="font-display mt-8 text-[34px] font-semibold leading-[1.3] sm:text-[52px] lg:text-[64px]"
        text={t(
          "ไม่ต้องเก่งมาก่อน ไม่ต้องมียิม แค่เริ่มวันละนิด แล้วปล่อยให้เปลวไฟพาคุณไปต่อ",
          "You don't need to be fit. You don't need a gym. Start a little every day, and let the flame carry you.",
        )}
      />
    </section>
  );
}

/* ================================================================== */
/* Act 3 — How it works (pinned scroll story)                           */
/* ================================================================== */
function ScreenGoal() {
  const t = useT();
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-5 pt-11">
      <Tally total={7} done={1} current={1} label="1/7" height="h-1" />
      <p className="font-display mt-2 text-xl font-semibold leading-tight">{t("เป้าหมายของคุณคืออะไร?", "What's your goal?")}</p>
      {(
        [
          [t("ลดน้ำหนัก", "Lose weight"), false],
          [t("เพิ่มกล้ามเนื้อ", "Build muscle"), true],
          [t("รักษาความฟิต", "Stay fit"), false],
        ] as [string, boolean][]
      ).map(([l, on]) => (
        <div key={l} className={cx("flex items-center justify-between rounded-[14px] border p-3 text-sm", on ? "border-accent bg-accent-soft" : "border-line")}>
          {l}
          {on && <Check className="size-4 text-accent" />}
        </div>
      ))}
      <div className="btn-primary mt-auto grid h-11 place-items-center rounded-full text-sm font-semibold">{t("ถัดไป", "Next")}</div>
    </div>
  );
}
function ScreenPlan() {
  const t = useT();
  const ids = ["goblet-squat", "romanian-deadlift", "glute-bridge"];
  const days: [string, string][] = [["จ", "M"], ["อ", "T"], ["พ", "W"], ["พฤ", "T"], ["ศ", "F"], ["ส", "S"], ["อา", "S"]];
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-5 pt-11">
      <p className="font-display text-xl font-semibold">{t("แผนสัปดาห์นี้", "This week")}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
        {days.map(([th, en], i) => (
          <span key={i} className={cx("rounded-[8px] border py-2", i === 2 ? "border-accent bg-accent-soft text-fg" : [0, 4, 5].includes(i) ? "border-line text-fg" : "border-line/50 text-fg-3")}>
            {t(th, en)}
          </span>
        ))}
      </div>
      {ids.map((id) => {
        const e = byId(id)!;
        return (
          <div key={id} className="flex items-center gap-3 rounded-[14px] border border-line p-2">
            <ExerciseVisual e={e} mode="ghost" stage={false} className="h-12 w-14 shrink-0 !rounded-[10px]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{shortName(t.l(e.name))}</p>
              <p className="tabular text-xs text-fg-3">{e.sets} × {e.reps}</p>
            </div>
          </div>
        );
      })}
      <div className="btn-primary mt-auto grid h-11 place-items-center rounded-full text-sm font-semibold">{t("เริ่มเลย", "Start now")}</div>
    </div>
  );
}
function ScreenSession({ rest }: { rest: number }) {
  const t = useT();
  const e = byId("romanian-deadlift")!;
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-5 pt-11">
      <div className="flex items-center justify-between text-xs text-fg-2">
        <span>✕</span>
        <span className="tabular font-display text-base text-fg">14:05</span>
        <span>II</span>
      </div>
      <Tally total={8} done={3} current={3} label="3/8" height="h-1" />
      <ExerciseVisual e={e} mode="loop" className="aspect-[5/4]" />
      <p className="font-display text-base font-semibold leading-tight">{shortName(t.l(e.name))}</p>
      <div className="flex items-center justify-between">
        <RestRing remaining={rest} total={60} size={92} label={t("พัก", "Rest")} live={false} />
        <div className="space-y-2 text-xs">
          <div className="rounded-full border border-line px-3 py-1.5 text-center">+20s</div>
          <div className="btn-primary rounded-full px-3 py-1.5 text-center font-semibold">{t("ข้าม", "Skip")}</div>
        </div>
      </div>
    </div>
  );
}

function HowItWorks() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  const [rest, setRest] = useState(60);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setStep(v < 0.34 ? 0 : v < 0.67 ? 1 : 2);
    setRest(Math.max(0, Math.round(60 - Math.max(0, (v - 0.67) / 0.33) * 60)));
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-5, 5]);
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const steps = [
    { n: "01", h: t("บอกเราเกี่ยวกับคุณ", "Tell us about you"), p: t("เป้าหมาย วันที่ว่าง อุปกรณ์ที่มี และส่วนที่ต้องระวัง ใช้เวลาราว 2 นาที", "Goal, free days, the equipment you own, anything to go easy on. About 2 minutes.") },
    { n: "02", h: t("รับแผนรายสัปดาห์", "Get your weekly plan"), p: t("พร้อมเหตุผลว่าทำไมเป็นท่านี้ และปรับเองได้ทุกเมื่อ", "With the why behind every pick — editable any time.") },
    { n: "03", h: t("กดเริ่ม แล้วทำตาม", "Press start, then follow"), p: t("ตัวจับเวลาบอกทุกเซ็ต ทุกช่วงพัก ไม่ต้องจำอะไรเลย", "The timer calls every set and every rest. Nothing to remember.") },
  ];
  const screens = [<ScreenGoal key="g" />, <ScreenPlan key="p" />, <ScreenSession key="s" rest={rest} />];

  if (reduced) {
    return (
      <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8">
        <Eyebrow>{t("วิธีใช้งาน", "How it works")}</Eyebrow>
        <ol className="mt-10 grid gap-10 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.n}>
              <Phone className="mx-auto h-[520px] w-[260px]">{screens[i]}</Phone>
              <p className="font-display mt-6 text-2xl font-semibold">{s.n} · {s.h}</p>
              <p className="mt-2 text-fg-2">{s.p}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={ref} id="how" className="relative h-[320vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div aria-hidden className="spotlight absolute inset-0 -z-10 opacity-60" />
        <div className="mx-auto grid w-full max-w-[1280px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-20 lg:px-8">
          <div className="relative">
            <Eyebrow>{t("วิธีใช้งาน", "How it works")}</Eyebrow>
            <div className="relative mt-8 pl-6">
              <div className="absolute left-0 top-1 h-[calc(100%-8px)] w-px bg-line" aria-hidden>
                <motion.div style={{ scaleY: fill }} className="h-full w-px origin-top bg-accent" />
              </div>
              <ol className="space-y-8 lg:space-y-12">
                {steps.map((s, i) => (
                  <li key={s.n} className={cx("transition-all duration-500", i === step ? "opacity-100" : "opacity-25 max-lg:hidden")} aria-current={i === step ? "step" : undefined}>
                    <span className={cx("font-display block text-5xl font-semibold leading-none sm:text-7xl", i === step ? "text-accent" : "text-fg-3")}>{s.n}</span>
                    <p className="font-display mt-3 text-2xl font-semibold sm:text-4xl">{s.h}</p>
                    <p className="mt-2 max-w-md text-fg-2 sm:text-lg">{s.p}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <motion.div style={{ rotate }} className="mx-auto">
            <Phone className="h-[440px] w-[220px] sm:h-[560px] sm:w-[280px]">
              {screens.map((screen, i) => (
                <motion.div
                  key={i}
                  aria-hidden={i !== step}
                  className="absolute inset-0"
                  initial={false}
                  animate={i === step ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: i < step ? -24 : 24, filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {screen}
                </motion.div>
              ))}
            </Phone>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 4 — Exercise reel (vertical scroll drives a film strip)          */
/* ================================================================== */
function Reel() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const measure = () => {
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);

  const cards = EXERCISES.map((e, i) => (
    <li key={e.id} className="w-[260px] shrink-0 sm:w-[340px]">
      <SpotlightCard className="card overflow-hidden rounded-[24px] p-2">
        <ExerciseVisual e={e} mode="loop" map className="aspect-[4/5] !rounded-[18px]" />
        <div className="flex items-end justify-between gap-3 px-2 pb-2 pt-4">
          <div className="min-w-0">
            <p className="tabular text-xs text-fg-3">{String(i + 1).padStart(2, "0")} / {EXERCISES.length}</p>
            <p className="font-display truncate text-xl font-semibold">{shortName(t.l(e.name))}</p>
            <p className="truncate text-sm text-fg-2">{e.group.map((g) => t.l(GROUP_LABEL[g])).join(" · ")}</p>
          </div>
          <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-xs text-fg-2">{t.l(LEVEL_LABEL[e.level])}</span>
        </div>
      </SpotlightCard>
    </li>
  ));

  const header = (
    <div className="mx-auto mb-10 flex w-full max-w-[1280px] flex-col justify-between gap-4 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
      <div>
        <Eyebrow>{t("คลังท่า", "The library")}</Eyebrow>
        <h2 className="font-display mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">{t("เห็นทุกจังหวะ ก่อนลงมือทำ", "See every rep before you do it")}</h2>
      </div>
      <p className="max-w-sm text-fg-2">{t("ภาพเคลื่อนไหวทุกท่า พร้อมไฮไลต์กล้ามเนื้อหลักและกล้ามเนื้อรอง", "Every move animated, with primary and secondary muscles highlighted.")}</p>
    </div>
  );

  if (reduced) {
    return (
      <section id="reel" className="scroll-mt-20 py-24">
        {header}
        <ul className="flex gap-5 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8">{cards}</ul>
      </section>
    );
  }

  return (
    <section ref={ref} id="reel" className="relative h-[300vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        {header}
        <div aria-hidden className="sprockets mb-4 h-3 opacity-60" />
        <motion.ul ref={track} style={{ x }} className="flex w-max gap-5 px-4 sm:px-6 lg:px-8">
          {cards}
        </motion.ul>
        <div aria-hidden className="sprockets mt-4 h-3 opacity-60" />
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 5 — The flame ignites as you scroll                              */
/* ================================================================== */
function FlameAct() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [state, setState] = useState<FlameState>("out");
  const [days, setDays] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setState(v < 0.18 ? "out" : v < 0.38 ? "ember" : "lit");
    setDays(Math.round(Math.min(1, Math.max(0, (v - 0.38) / 0.4)) * 12));
  });
  const scale = useTransform(scrollYProgress, [0, 0.6], [0.6, 1.1]);
  const glow = useTransform(scrollYProgress, [0.25, 0.7], [0, 1]);
  const shownState: FlameState = reduced ? "lit" : state;
  const shownDays = reduced ? 12 : days;

  const rules: [FlameState, string, string][] = [
    ["lit", "เข้าแอปแล้วเห็นสถานะไฟของวันนี้", "Sign in to see today's flame"],
    ["ember", "ทำเควสประจำวันให้ครบก่อนเที่ยงคืน", "Finish the daily quest before midnight"],
    ["out", "พลาดได้ เริ่มใหม่พรุ่งนี้เสมอ", "Miss a day? Start fresh tomorrow"],
  ];

  return (
    <section ref={ref} id="flame" className={cx("relative", reduced ? "py-24" : "h-[240vh]")}>
      <div className={cx("grain relative isolate flex items-center overflow-hidden", reduced ? "" : "sticky top-0 h-[100svh]")}>
        <motion.div aria-hidden style={reduced ? undefined : { opacity: glow }} className="absolute inset-0 -z-10 bg-[radial-gradient(50%_50%_at_30%_55%,color-mix(in_srgb,var(--accent)_22%,transparent)_0%,transparent_70%)]" />
        {!reduced && <Embers count={18} />}
        <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative grid place-items-center">
            <motion.div style={reduced ? undefined : { scale }}>
              <Flame state={shownState} size={240} className="drop-shadow-[0_0_60px_color-mix(in_srgb,var(--accent)_55%,transparent)]" title={t("เปลวไฟประจำวัน", "Daily flame")} />
            </motion.div>
            <p className="font-display -mt-4 text-center">
              <span className="tabular text-8xl font-semibold leading-none sm:text-9xl">{shownDays}</span>
              <span className="mt-2 block text-lg text-fg-2">{t("วันติดต่อกัน", "day streak")}</span>
            </p>
          </div>
          <div>
            <Eyebrow>{t("เปลวไฟประจำวัน", "The daily flame")}</Eyebrow>
            <h2 className="font-display mt-4 text-4xl font-semibold leading-tight sm:text-6xl">{t("นิสัยดี ๆ เริ่มจากไฟดวงเล็ก ๆ", "Great habits start with a small flame")}</h2>
            <ul className="mt-8 space-y-5">
              {rules.map(([s, th, en]) => (
                <li key={s} className="flex items-center gap-4 text-lg">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-line bg-surface-1">
                    <Flame state={s} size={26} animate={false} />
                  </span>
                  <span className="text-fg-2">{t(th, en)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 6 — Features                                                     */
/* ================================================================== */
function Features() {
  const t = useT();
  const stats: [number, string][] = [
    [EXERCISES.length, t("ท่าพื้นฐาน", "core moves")],
    [3, t("ธีม", "themes")],
    [2, t("ภาษา", "languages")],
  ];
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-28 sm:px-6 lg:px-8 lg:py-40">
      <Reveal>
        <Eyebrow>{t("ทุกอย่างที่ต้องใช้", "Everything you need")}</Eyebrow>
        <h2 className="font-display mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">{t("ไม่มีอะไรเกิน ไม่มีอะไรขาด", "Nothing extra. Nothing missing.")}</h2>
      </Reveal>
      <div className="mt-14 grid gap-4 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <SpotlightCard className="card h-full rounded-[28px] p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <CoachMark size={40} />
              <h3 className="font-display text-2xl font-semibold">{t("โค้ชที่รู้จักแผนของคุณ", "A coach who knows your plan")}</h3>
            </div>
            <div className="mt-8 space-y-4 text-[15px]">
              <p className="ml-auto w-fit max-w-[85%] rounded-[20px] rounded-br-md bg-surface-3 px-4 py-3">
                {t("ทำลันจ์แล้วเข่าไม่ค่อยสบาย ทำท่าไหนแทนได้บ้าง?", "Lunges feel off on my knees. What can I do instead?")}
              </p>
              <p className="max-w-[90%] leading-relaxed text-fg-2">
                {t("ลองกลูทบริดจ์ 3 × 12 แทนได้ครับ ถ้าเจ็บแปลบหรือเป็นต่อเนื่อง ควรปรึกษาผู้เชี่ยวชาญ", "Try glute bridges, 3 × 12. If pain is sharp or keeps coming back, please see a professional.")}
              </p>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-fg-3">
              <MessageCircle className="size-4" aria-hidden />
              {t("คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์", "General guidance, not medical advice")}
            </p>
          </SpotlightCard>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.1}>
          <SpotlightCard className="card relative h-full overflow-hidden rounded-[28px] p-7 sm:p-9">
            <div aria-hidden className="absolute -right-16 -top-16 size-60 rounded-full bg-accent/20 blur-3xl" />
            <div className="flex items-center gap-3">
              <Swords className="size-6 text-fg-2" aria-hidden />
              <h3 className="font-display text-2xl font-semibold">Rep Battle</h3>
            </div>
            <p className="mt-2 text-fg-2">{t("เลือกท่า ตั้งเวลา แล้วแข่งกับสถิติตัวเอง", "Pick a move, beat the clock, beat your best.")}</p>
            <div className="mt-8 flex items-end justify-between">
              <CountUp to={24} className="font-display text-[110px] font-semibold leading-none" />
              <div className="text-right">
                <p className="tabular font-display text-2xl">0:38</p>
                <p className="text-sm text-fg-2">{t("สควอทถือดัมเบล · 60 วิ", "Goblet squat · 60s")}</p>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-3">
              <motion.div initial={{ width: 0 }} whileInView={{ width: "63%" }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }} className="btn-primary h-full rounded-full" />
            </div>
          </SpotlightCard>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.05}>
          <SpotlightCard className="card h-full rounded-[28px] p-7 sm:p-9">
            <Salad className="size-7 text-fg-2" aria-hidden />
            <h3 className="font-display mt-4 text-2xl font-semibold">{t("ไอเดียอาหารแบบไทย", "Thai food ideas")}</h3>
            <p className="mt-2 text-fg-2">{t("ข้าวกะเพราไก่ไข่ดาว ต้มจืดเต้าหู้ ส้มตำไก่ย่าง — ทำง่าย กินได้จริง", "Basil chicken rice, clear tofu soup, papaya salad — simple and real.")}</p>
          </SpotlightCard>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.15}>
          <SpotlightCard className="card h-full rounded-[28px] p-7 sm:p-9">
            <h3 className="font-display text-2xl font-semibold">{t("เริ่มจากพื้นฐานที่ทำได้จริง", "Start from basics you can really do")}</h3>
            <dl className="mt-8 grid grid-cols-3 gap-4">
              {stats.map(([n, l]) => (
                <div key={l}>
                  <dd className="font-display text-6xl font-semibold">
                    <CountUp to={n} />
                  </dd>
                  <dt className="mt-1 text-sm text-fg-2">{l}</dt>
                </div>
              ))}
            </dl>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 7 — Themes                                                       */
/* ================================================================== */
function ThemeCard({ id, name, mood }: { id: ThemeId; name: string; mood: string }) {
  const { prefs, set } = usePrefs();
  const on = prefs.theme === id;
  const e = byId("biceps-curl")!;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set({ theme: id })}
      className={cx("group relative w-full overflow-hidden rounded-[28px] border text-left transition-transform duration-500 hover:-translate-y-1.5", on ? "border-accent ring-2 ring-accent" : "border-line")}
    >
      <div data-theme={id} className="bg-bg p-5 text-fg">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-1 px-2.5 py-1 text-xs">
            <Flame size={14} animate={false} /> <span className="tabular">12</span>
          </span>
          <span className="size-6 rounded-full bg-surface-3" />
        </div>
        <div className="card mt-4 p-4">
          <p className="text-[11px] text-fg-2">TODAY&apos;S MOVE</p>
          <p className="font-display text-lg font-semibold">Upper Body</p>
          <ExerciseVisual e={e} mode="ghost" className="mt-2 aspect-[16/9]" />
          <div className="btn-primary mt-3 grid h-10 place-items-center rounded-full text-sm font-semibold">Start</div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line bg-surface-1 px-5 py-4">
        <div>
          <p className="font-display text-lg font-semibold">{name}</p>
          <p className="text-sm text-fg-2">{mood}</p>
        </div>
        <span className={cx("grid size-8 place-items-center rounded-full border", on ? "border-accent bg-accent text-on-accent" : "border-line")}>{on && <Check className="size-4" strokeWidth={3} />}</span>
      </div>
    </button>
  );
}

function Themes() {
  const t = useT();
  return (
    <section id="themes" className="scroll-mt-20 border-y border-line bg-surface-1/40">
      <div className="mx-auto max-w-[1280px] px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Eyebrow>{t("ธีม", "Themes")}</Eyebrow>
            <h2 className="font-display mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">{t("เลือกบรรยากาศที่ทำให้คุณอยากขยับ", "Pick the mood that gets you moving")}</h2>
          </div>
          <p className="max-w-sm text-fg-2">{t("ลองกดเลือก — ทั้งหน้านี้จะเปลี่ยนตามทันที", "Try one — this whole page switches instantly.")}</p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Reveal><ThemeCard id="obsidian" name="Obsidian Performance" mood={t("ดำลาวา แสงไฟอุ่น", "Molten black, warm light")} /></Reveal>
          <Reveal delay={0.1}><ThemeCard id="wellness" name="Pure Wellness" mood={t("สว่าง โปร่ง สบายตา", "Light, airy, easy")} /></Reveal>
          <Reveal delay={0.2}><ThemeCard id="neon" name="Neon Energy" mood={t("สนุก มีพลัง", "Playful, high energy")} /></Reveal>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Act 8 — Safety & final call                                          */
/* ================================================================== */
function Safety() {
  const t = useT();
  const items = [
    { Icon: HeartPulse, h: t("ไม่วินิจฉัย ไม่รับปากเกินจริง", "No diagnoses, no false promises"), p: t("ถ้าเจ็บ ให้หยุดท่านั้นและปรึกษาผู้เชี่ยวชาญ", "If something hurts, stop and seek professional advice.") },
    { Icon: LockKeyhole, h: t("ข้อมูลอ่อนไหวเห็นเฉพาะคุณ", "Sensitive notes stay yours"), p: t("ส่งออกหรือลบบัญชีได้ทุกเมื่อ", "Export or delete your account any time.") },
    { Icon: Video, h: t("กล้องเป็นทางเลือก", "Camera is optional"), p: t("มาภายหลัง และประมวลผลบนเครื่องเป็นค่าเริ่มต้น", "Coming later, processed on your device by default.") },
    { Icon: EyeOff, h: t("กระดานผู้นำแบบสมัครใจ", "Opt-in leaderboard"), p: t("แสดงแค่ชื่อเล่นและคะแนน", "Only a display name and a score.") },
  ];
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <ShieldCheck className="size-10 text-accent" aria-hidden />
          <h2 className="font-display mt-5 text-4xl font-semibold leading-tight sm:text-6xl">
            <span className="block">{t("ปลอดภัยก่อน", "Safety first.")}</span>
            <span className="block text-fg-2">{t("เป็นส่วนตัวเสมอ", "Private always.")}</span>
          </h2>
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map(({ Icon, h, p }, i) => (
            <Reveal key={h} as="li" delay={i * 0.08}>
              <SpotlightCard className="card h-full rounded-[22px] p-6">
                <Icon className="size-6 text-fg-2" aria-hidden />
                <p className="font-display mt-4 text-lg font-semibold">{h}</p>
                <p className="mt-1 text-fg-2">{p}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FinalCall() {
  const t = useT();
  return (
    <section className="grain relative isolate overflow-hidden border-t border-line">
      <div aria-hidden className="spotlight absolute inset-0 -z-10" />
      <Embers count={20} />
      <div className="mx-auto max-w-[1280px] px-4 py-32 text-center sm:px-6 lg:px-8 lg:py-44">
        <Reveal>
          <Flame size={84} className="mx-auto drop-shadow-[0_0_40px_color-mix(in_srgb,var(--accent)_60%,transparent)]" />
        </Reveal>
        <h2 className="font-display mx-auto mt-10 max-w-4xl text-5xl font-semibold leading-[1.12] tracking-tight sm:text-7xl lg:text-8xl">
          <WordReveal text={t("ครั้งแรก ใช้เวลาแค่ 20 นาที", "Your first workout takes 20 minutes.")} locale={t.locale} />
        </h2>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-xl text-lg text-fg-2">{t("ไม่ต้องมีอุปกรณ์ ไม่ต้องเก่งมาก่อน แค่เริ่ม", "No equipment. No experience. Just start.")}</p>
          <div className="mt-10 flex justify-center">
            <GoogleButton size="xl" />
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-fg-3">
            {[t("เริ่มฟรี", "Free to start"), t("จังหวะปลอดภัยสำหรับมือใหม่", "Beginner-safe pacing"), t("ข้อมูลเป็นของคุณ", "Your data stays yours")].map((x) => (
              <li key={x} className="flex items-center gap-2">
                <CircleCheck className="size-4 text-accent" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/** Shows why the visitor landed here: protected-route redirect, failed sign-in, or a deleted account. */
function SignInNotice() {
  const t = useT();
  const [reason, setReason] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once after hydration
    setReason(q.get("deleted") === "1" ? "deleted" : q.get("signin"));
  }, []);
  if (reason !== "required" && reason !== "failed" && reason !== "deleted") return null;
  return (
    <div role="status" className="fixed inset-x-4 top-20 z-50 mx-auto max-w-md rounded-full border border-line bg-surface-1/90 px-5 py-3 text-center text-sm shadow-2xl backdrop-blur">
      {reason === "required"
        ? t("กรุณาเข้าสู่ระบบด้วย Google ก่อนเข้าแอป", "Please sign in with Google to open the app")
        : reason === "deleted"
          ? t("ลบบัญชีและข้อมูลทั้งหมดของคุณเรียบร้อยแล้ว", "Your account and all your data have been deleted")
          : t("เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง", "Sign-in didn't work — please try again")}
    </div>
  );
}

/* ================================================================== */
export default function Landing() {
  const t = useT();
  return (
    <div className="min-h-dvh overflow-x-clip">
      <SmoothScroll />
      <SignInNotice />
      <Nav />
      <main id="main">
        <Hero />
        <Manifesto />
        <HowItWorks />
        <Reel />
        <FlameAct />
        <Features />
        <Themes />
        <Safety />
        <FinalCall />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-10 text-sm text-fg-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Wordmark className="text-base" />
          <p>{t("FitDuel · ภาพเคลื่อนไหวท่า: Flow exercise dataset (CC0) · ตัวจับท่า: MediaPipe (Apache-2.0)", "FitDuel · Exercise motion: Flow exercise dataset (CC0) · Pose detection: MediaPipe (Apache-2.0)")}</p>
          <Link href="/home" className="underline underline-offset-4 hover:text-fg">
            {t("เข้าแอป (ถ้าเข้าสู่ระบบแล้ว)", "Open app (if signed in)")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
