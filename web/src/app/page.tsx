"use client";

import Link from "next/link";
import { ArrowDown, Check, CircleCheck, EyeOff, HeartPulse, LockKeyhole, Pause, ShieldCheck, Timer, Video } from "lucide-react";
import type { ReactNode } from "react";
import { CoachMark, Flame, RestRing, Wordmark } from "@/components/art";
import { PoseThumb } from "@/components/pose";
import { LangToggle } from "@/components/shell";
import { GoogleButton } from "@/components/signin";
import { cx, Tally } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { usePrefs, type ThemeId } from "@/lib/prefs";
import { byId, EXERCISES } from "@/mock/exercises";

/* ------------------------------------------------------------ */
/* Phone frame with a live mini session screen                    */
/* ------------------------------------------------------------ */
function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "relative rounded-[46px] bg-[#05070b] p-[10px] shadow-[0_40px_120px_-20px_rgb(0_0_0/0.6),0_0_0_1px_rgb(255_255_255/0.08)]",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[36px] bg-bg">
        <div aria-hidden className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#05070b]" />
        {children}
      </div>
    </div>
  );
}

function MiniSession() {
  const t = useT();
  const e = byId("goblet-squat")!;
  return (
    <div className="flex flex-col gap-3 px-4 pb-5 pt-11 text-left">
      <div className="flex items-center justify-between text-xs text-fg-2">
        <span>✕</span>
        <span className="tabular font-display text-base text-fg">12:48</span>
        <Pause className="size-4" aria-hidden />
      </div>
      <Tally total={6} done={2} current={2} label="2/6" height="h-1.5" />
      <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} loop className="aspect-[5/4]" title={t.l(e.name)} />
      <div>
        <p className="font-display text-lg font-semibold leading-tight">{t.l(e.name).replace(/\s*\(.*\)/, "")}</p>
        <p className="mt-1 text-xs text-fg-2">{t("เซ็ต 2 จาก 3", "Set 2 of 3")}</p>
      </div>
      <p className="tabular font-display text-5xl font-semibold leading-none">
        10 <span className="text-base font-normal text-fg-2">{t("ครั้ง", "reps")}</span>
      </p>
      <div className="mt-1 grid h-12 place-items-center rounded-full bg-accent text-sm font-semibold text-on-accent">{t("เสร็จเซ็ตนี้", "Done set")}</div>
    </div>
  );
}

function Float({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("absolute rounded-[20px] border border-line bg-surface-1/90 p-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] backdrop-blur-md", className)}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------ */
/* Theme preview: each card renders inside its own data-theme    */
/* ------------------------------------------------------------ */
function ThemeCard({ id, name, mood }: { id: ThemeId; name: string; mood: string }) {
  const { prefs, set } = usePrefs();
  const on = prefs.theme === id;
  const e = byId("biceps-curl")!;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set({ theme: id })}
      className={cx(
        "group relative overflow-hidden rounded-[28px] border text-left transition-transform duration-300 hover:-translate-y-1",
        on ? "border-accent ring-2 ring-accent" : "border-line",
      )}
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
          <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} className="mt-2 aspect-[16/9]" title={e.name.en} />
          <div className={cx("mt-3 grid h-10 place-items-center rounded-full bg-accent text-sm font-semibold text-on-accent", id === "neon" && "live-glow")}>Start</div>
        </div>
        <div className="mt-3 flex gap-1">
          {[1, 1, 1, 0].map((f, i) => (
            <span key={i} className={cx("h-1.5 flex-1 rounded-full", f ? "bg-accent" : "bg-surface-3")} />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line bg-surface-1 px-5 py-4">
        <div>
          <p className="font-display text-lg font-semibold">{name}</p>
          <p className="text-sm text-fg-2">{mood}</p>
        </div>
        <span className={cx("grid size-8 place-items-center rounded-full border", on ? "border-accent bg-accent text-on-accent" : "border-line")}>
          {on && <Check className="size-4" strokeWidth={3} />}
        </span>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------ */
export default function Landing() {
  const t = useT();
  const marquee = EXERCISES.map((e) => t.l(e.name).replace(/\s*\(.*\)/, ""));
  const curl = byId("biceps-curl")!;
  const row = byId("one-arm-row")!;
  const lunge = byId("reverse-lunge")!;

  return (
    <div className="min-h-dvh overflow-x-clip">
      {/* NAV */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Wordmark />
          <nav aria-label={t("ส่วนต่าง ๆ", "Sections")} className="hidden items-center gap-8 text-[15px] text-fg-2 lg:flex">
            <a href="#how" className="hover:text-fg">{t("วิธีใช้งาน", "How it works")}</a>
            <a href="#features" className="hover:text-fg">{t("ฟีเจอร์", "Features")}</a>
            <a href="#themes" className="hover:text-fg">{t("ธีม", "Themes")}</a>
            <a href="#safety" className="hover:text-fg">{t("ความปลอดภัย", "Safety")}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangToggle />
            <span className="hidden sm:block">
              <GoogleButton size="sm" variant="secondary" label={t("เข้าสู่ระบบ", "Sign in")} />
            </span>
          </div>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="grain relative isolate pt-16">
          <div aria-hidden className="spotlight absolute inset-0 -z-10" />
          <div aria-hidden className="gridlines absolute inset-0 -z-10" />
          <div className="mx-auto grid max-w-[1280px] items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:min-h-[calc(100dvh-64px)] lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-10">
            <div className="rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-1/70 px-3 py-1.5 text-sm text-fg-2 backdrop-blur">
                <span className="size-1.5 rounded-full bg-accent" />
                {t("โค้ชออกกำลังกายส่วนตัว สำหรับมือใหม่", "A personal training coach for beginners")}
              </p>
              <h1 className="font-display mt-6 text-[52px] font-semibold leading-[1.12] tracking-tight sm:text-[76px] lg:text-[92px]">
                {t("เริ่มให้ดี", "Start strong.")}
                <br />
                <span className="text-gradient-accent">{t("จุดไฟให้ติด", "Stay lit.")}</span>
              </h1>
              <p className="mt-7 max-w-[32rem] text-lg leading-relaxed text-fg-2 sm:text-xl">
                {t(
                  "แผนที่ออกแบบมาเพื่อคุณ ตัวจับเวลาที่พาทำทีละขั้น และเปลวไฟประจำวันที่ทำให้อยากกลับมาอีก",
                  "A plan made for you, a timer that guides every rep, and a daily flame that makes you want to come back.",
                )}
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <GoogleButton size="xl" />
                <a href="#how" className="inline-flex h-16 items-center justify-center gap-2 rounded-full px-6 text-fg-2 hover:text-fg">
                  {t("ดูว่าทำงานอย่างไร", "See how it works")}
                  <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-fg-2">
                {[
                  [CircleCheck, t("เริ่มฟรี", "Free to start")],
                  [HeartPulse, t("จังหวะปลอดภัยสำหรับมือใหม่", "Beginner-safe pacing")],
                  [LockKeyhole, t("ข้อมูลเป็นของคุณ", "Your data stays yours")],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof CircleCheck;
                  return (
                    <li key={label as string} className="flex items-center gap-2">
                      <I className="size-4 text-accent" aria-hidden />
                      {label as string}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Product composition */}
            <div className="relative mx-auto h-[600px] w-full max-w-[520px] sm:h-[640px]" aria-hidden>
              <div className="absolute inset-x-0 top-8 mx-auto h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl" />
              <Phone className="floaty absolute left-1/2 top-0 w-[290px] -translate-x-1/2 sm:w-[310px]">
                <MiniSession />
              </Phone>
              <Float className="floaty-slow -left-10 top-20 hidden w-[196px] sm:block">
                <div className="flex items-center gap-3">
                  <Flame size={40} />
                  <div>
                    <p className="tabular font-display text-3xl font-semibold leading-none">12</p>
                    <p className="text-xs text-fg-2">{t("วันติดต่อกัน", "day streak")}</p>
                  </div>
                </div>
                <div className="mt-3 flex justify-between">
                  {[1, 1, 1, 1, 1, 1, 0].map((l, i) => (
                    <Flame key={i} size={16} state={l ? "lit" : "ember"} animate={false} />
                  ))}
                </div>
              </Float>
              <Float className="floaty -right-6 top-[230px] hidden w-[176px] text-center sm:block">
                <div className="mx-auto w-fit">
                  <RestRing remaining={45} total={60} size={124} label={t("พัก", "Rest")} live={false} />
                </div>
                <div className="mt-3 flex justify-center gap-2 text-xs">
                  <span className="rounded-full border border-line px-2.5 py-1">+20s</span>
                  <span className="rounded-full bg-accent px-2.5 py-1 font-medium text-on-accent">{t("ข้าม", "Skip")}</span>
                </div>
              </Float>
              <Float className="floaty-slow -bottom-2 -left-8 hidden w-[220px] sm:block">
                <p className="text-xs text-fg-2">{t("เควสวันนี้", "Today's quest")}</p>
                <Tally total={3} done={2} label="2/3" className="mt-2" />
                <ul className="mt-3 space-y-1.5 text-sm">
                  <li className="flex items-center gap-2 text-fg-2 line-through"><CircleCheck className="size-4 text-success" />{t("เดิน 10 นาที", "Walk 10 min")}</li>
                  <li className="flex items-center gap-2 text-fg-2 line-through"><CircleCheck className="size-4 text-success" />{t("ยืดเหยียด 5 นาที", "Stretch 5 min")}</li>
                  <li className="flex items-center gap-2"><span className="size-4 rounded-full border-2 border-line" />{t("ออกกำลังกาย", "Workout")}</li>
                </ul>
              </Float>
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <section aria-label={t("ตัวอย่างท่า", "Sample exercises")} className="marquee-wrap overflow-hidden border-y border-line bg-surface-1/50 py-6">
          <div className="marquee flex w-max gap-10 whitespace-nowrap font-display text-3xl font-medium text-fg-3 sm:text-4xl">
            {[...marquee, ...marquee].map((n, i) => (
              <span key={i} className="flex items-center gap-10">
                {n}
                <span className="size-2 rounded-full bg-accent" />
              </span>
            ))}
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <p className="overline">{t("วิธีใช้งาน", "How it works")}</p>
          <h2 className="font-display mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
            {t("สามขั้น จากศูนย์ สู่ครั้งแรกที่ทำได้จริง", "Three steps from zero to your first real workout")}
          </h2>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-line bg-line lg:grid-cols-3">
            {[
              ["01", t("บอกเราเกี่ยวกับคุณ", "Tell us about you"), t("เป้าหมาย วันที่ว่าง อุปกรณ์ที่มี และส่วนที่ต้องระวัง ใช้เวลาราว 2 นาที", "Goal, free days, the equipment you own, anything to go easy on. About 2 minutes.")],
              ["02", t("รับแผนรายสัปดาห์", "Get your weekly plan"), t("พร้อมเหตุผลว่าทำไมเป็นท่านี้ และปรับเองได้ทุกเมื่อ", "With the why behind every pick — and editable any time.")],
              ["03", t("กดเริ่ม แล้วทำตาม", "Press start and follow"), t("ตัวจับเวลาบอกทุกเซ็ต ทุกช่วงพัก ไม่ต้องจำอะไรเลย", "The timer calls every set and every rest. Nothing to remember.")],
            ].map(([n, h, p]) => (
              <li key={n} className="bg-bg p-8 sm:p-10">
                <span className="font-display block text-7xl font-semibold text-transparent [-webkit-text-stroke:1.5px_var(--fg-3)] opacity-60 sm:text-8xl">{n}</span>
                <h3 className="font-display mt-6 text-2xl font-semibold">{h}</h3>
                <p className="mt-3 text-fg-2">{p}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* BENTO FEATURES */}
        <section id="features" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">
          <p className="overline">{t("ฟีเจอร์", "Features")}</p>
          <h2 className="font-display mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
            {t("ทุกอย่างที่มือใหม่ต้องใช้ ไม่มีอะไรเกิน", "Everything a beginner needs. Nothing extra.")}
          </h2>

          <div className="mt-14 grid gap-4 lg:grid-cols-12">
            {/* Exercises */}
            <article className="card relative overflow-hidden rounded-[28px] p-7 lg:col-span-7 lg:row-span-2">
              <h3 className="font-display text-2xl font-semibold">{t("ทุกท่า เห็นชัดว่าทำยังไง", "See exactly how every move is done")}</h3>
              <p className="mt-2 max-w-md text-fg-2">
                {t("ท่าเริ่ม ท่าจบ และกล้ามเนื้อที่ใช้ — พร้อมขั้นตอนสั้น ๆ และข้อควรระวัง", "Start, end and the muscles that work — with short steps and safety notes.")}
              </p>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {[curl, row, lunge].map((e) => (
                  <figure key={e.id}>
                    <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} prop={e.prop} className="aspect-[4/5]" title={t.l(e.name)} />
                    <figcaption className="mt-2 text-sm text-fg-2">{t.l(e.name).replace(/\s*\(.*\)/, "")}</figcaption>
                  </figure>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-5 text-sm text-fg-2">
                <span className="flex items-center gap-2"><span className="size-3 rounded-full bg-muscle-1" />{t("กล้ามเนื้อหลัก", "Primary")}</span>
                <span className="flex items-center gap-2"><span className="size-3 rounded-full bg-muscle-2" />{t("กล้ามเนื้อรอง", "Secondary")}</span>
              </div>
            </article>

            {/* Flame */}
            <article className="card relative overflow-hidden rounded-[28px] p-7 lg:col-span-5">
              <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-flame/15 blur-3xl" />
              <h3 className="font-display text-2xl font-semibold">{t("เปลวไฟประจำวัน", "A daily flame")}</h3>
              <p className="mt-2 text-fg-2">{t("ทำเควสให้ครบก่อนเที่ยงคืน ไฟก็ลุกต่อ พลาดก็เริ่มใหม่ได้เสมอ", "Finish the quest before midnight and it keeps burning. Miss it? Start fresh tomorrow.")}</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm">
                {(
                  [
                    ["lit", t("ลุกอยู่", "Lit")],
                    ["ember", t("ใกล้ดับ", "At risk")],
                    ["out", t("ดับแล้ว", "Out")],
                  ] as const
                ).map(([s, l]) => (
                  <div key={s} className="rounded-[18px] border border-line bg-surface-2 py-5">
                    <Flame state={s} size={40} className="mx-auto" />
                    <p className="mt-2 text-fg-2">{l}</p>
                  </div>
                ))}
              </div>
            </article>

            {/* Session */}
            <article className="card relative overflow-hidden rounded-[28px] p-7 lg:col-span-5">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold">{t("ตัวจับเวลาที่พาทำ", "A timer that coaches")}</h3>
                  <p className="mt-2 text-fg-2">{t("พักเพิ่ม +20 วิ ข้าม หรือหยุดชั่วคราวได้ในนิ้วเดียว", "+20s, skip or pause — one thumb, no thinking.")}</p>
                </div>
                <Timer className="size-6 shrink-0 text-fg-2" aria-hidden />
              </div>
              <div className="mt-6 flex items-center gap-6">
                <RestRing remaining={42} total={60} size={128} label={t("พัก", "Rest")} live={false} />
                <div className="flex-1 space-y-2">
                  <div className="h-11 rounded-full border border-line text-center text-sm leading-[44px]">+20s</div>
                  <div className="h-11 rounded-full bg-accent text-center text-sm font-semibold leading-[44px] text-on-accent">{t("ข้ามการพัก", "Skip rest")}</div>
                </div>
              </div>
            </article>

            {/* Coach */}
            <article className="card rounded-[28px] p-7 lg:col-span-6">
              <div className="flex items-center gap-3">
                <CoachMark size={36} />
                <h3 className="font-display text-2xl font-semibold">{t("โค้ชที่รู้จักแผนของคุณ", "A coach who knows your plan")}</h3>
              </div>
              <div className="mt-6 space-y-3 text-[15px]">
                <p className="ml-auto w-fit max-w-[85%] rounded-[18px] rounded-br-md bg-surface-3 px-4 py-2.5">
                  {t("ทำลันจ์แล้วเข่าไม่ค่อยสบาย ทำท่าไหนแทนได้บ้าง?", "Lunges feel off on my knees. What can I do instead?")}
                </p>
                <p className="max-w-[90%] text-fg-2">
                  {t("ลองกลูทบริดจ์ 3 × 12 แทนได้ครับ ถ้าเจ็บแปลบหรือเป็นต่อเนื่อง ควรปรึกษาผู้เชี่ยวชาญ", "Try glute bridges, 3 × 12. If pain is sharp or keeps coming back, please see a professional.")}
                </p>
              </div>
              <p className="mt-5 text-xs text-fg-3">{t("คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์", "General guidance, not medical advice")}</p>
            </article>

            {/* Rep battle */}
            <article className="card relative overflow-hidden rounded-[28px] p-7 lg:col-span-6">
              <h3 className="font-display text-2xl font-semibold">Rep Battle</h3>
              <p className="mt-2 text-fg-2">{t("เลือกท่า ตั้งเวลา แล้วแข่งกับสถิติของตัวเองและเพื่อน ๆ", "Pick a move, set the clock, beat your best.")}</p>
              <div className="mt-6 flex items-end justify-between">
                <p className="tabular font-display text-8xl font-semibold leading-none">24</p>
                <div className="text-right">
                  <p className="tabular font-display text-2xl">0:38</p>
                  <p className="text-sm text-fg-2">{t("สควอท · 60 วิ", "Squat · 60s")}</p>
                </div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full w-[63%] rounded-full bg-accent" />
              </div>
            </article>
          </div>
        </section>

        {/* THEMES */}
        <section id="themes" className="border-y border-line bg-surface-1/40">
          <div className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="overline">{t("ธีม", "Themes")}</p>
                <h2 className="font-display mt-3 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
                  {t("เลือกบรรยากาศที่ทำให้คุณอยากขยับ", "Pick the mood that gets you moving")}
                </h2>
              </div>
              <p className="max-w-sm text-fg-2">{t("ลองกดเลือก — ทั้งหน้านี้จะเปลี่ยนตามทันที", "Try one — this whole page switches instantly.")}</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <ThemeCard id="obsidian" name="Obsidian Performance" mood={t("เข้ม นิ่ง มั่นใจ", "Dark, calm, confident")} />
              <ThemeCard id="wellness" name="Pure Wellness" mood={t("สว่าง โปร่ง สบายตา", "Light, airy, easy")} />
              <ThemeCard id="neon" name="Neon Energy" mood={t("สนุก มีพลัง", "Playful, high energy")} />
            </div>
          </div>
        </section>

        {/* SAFETY */}
        <section id="safety" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <ShieldCheck className="size-10 text-accent" aria-hidden />
              <h2 className="font-display mt-5 text-4xl font-semibold leading-tight sm:text-5xl">{t("ปลอดภัยก่อน\nเป็นส่วนตัวเสมอ", "Safety first.\nPrivate always.").split("\n").map((l, i) => <span key={i} className="block">{l}</span>)}</h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {[
                [HeartPulse, t("ไม่วินิจฉัย ไม่รับปากเกินจริง", "No diagnoses, no false promises"), t("ถ้าเจ็บ ให้หยุดท่านั้นและปรึกษาผู้เชี่ยวชาญ", "If something hurts, stop and seek professional advice.")],
                [LockKeyhole, t("ข้อมูลอ่อนไหวเห็นเฉพาะคุณ", "Sensitive notes stay yours"), t("ส่งออกหรือลบบัญชีได้ทุกเมื่อ", "Export or delete your account any time.")],
                [Video, t("กล้องเป็นทางเลือก", "Camera is optional"), t("ฟีเจอร์กล้องจะมาภายหลัง และประมวลผลบนเครื่องเป็นค่าเริ่มต้น", "Coming later, processed on your device by default.")],
                [EyeOff, t("กระดานผู้นำแบบสมัครใจ", "Opt-in leaderboard"), t("แสดงแค่ชื่อเล่นและคะแนน ไม่มีข้อมูลสุขภาพ", "Only a display name and score. Never health data.")],
              ].map(([Icon, h, p]) => {
                const I = Icon as typeof HeartPulse;
                return (
                  <li key={h as string} className="card rounded-[22px] p-6">
                    <I className="size-6 text-fg-2" aria-hidden />
                    <p className="font-display mt-4 text-lg font-semibold">{h as string}</p>
                    <p className="mt-1 text-fg-2">{p as string}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="grain relative isolate overflow-hidden border-t border-line">
          <div aria-hidden className="spotlight absolute inset-0 -z-10" />
          <div className="mx-auto max-w-[1280px] px-4 py-28 text-center sm:px-6 lg:px-8 lg:py-36">
            <Flame size={64} className="mx-auto" />
            <h2 className="font-display mx-auto mt-8 max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
              {t("ครั้งแรก ใช้เวลาแค่ 20 นาที", "Your first workout takes 20 minutes.")}
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-fg-2">{t("ไม่ต้องมีอุปกรณ์ ไม่ต้องเก่งมาก่อน แค่เริ่ม", "No equipment. No experience. Just start.")}</p>
            <div className="mt-10 flex justify-center">
              <GoogleButton size="xl" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-10 text-sm text-fg-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Wordmark className="text-base" />
          <p>{t("ต้นแบบเพื่อรีวิวดีไซน์ · ข้อมูลทั้งหมดเป็นข้อมูลจำลอง", "Design prototype · all data is mock data")}</p>
          <Link href="/home" className="underline underline-offset-4 hover:text-fg">
            {t("เข้าแอป (ถ้าเข้าสู่ระบบแล้ว)", "Open app (if signed in)")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
