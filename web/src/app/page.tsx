"use client";

import Link from "next/link";
import { CalendarDays, ClipboardList, LockKeyhole, MessageCircle, ShieldCheck, Swords, Timer } from "lucide-react";
import { Flame, RestRing, Wordmark } from "@/components/art";
import { PosePanel, PoseThumb } from "@/components/pose";
import { LangToggle } from "@/components/shell";
import { GoogleButton } from "@/components/signin";
import { Badge, buttonClass, Tally } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { byId } from "@/mock/exercises";

export default function Landing() {
  const t = useT();
  const goblet = byId("goblet-squat")!;
  const row = byId("one-arm-row")!;

  const steps = [
    { icon: ClipboardList, th: "บอกเป้าหมายของคุณ", en: "Tell us your goal", dth: "เป้าหมาย ตารางเวลา อุปกรณ์ที่มี", den: "Goal, schedule and the equipment you have" },
    { icon: CalendarDays, th: "รับแผนรายสัปดาห์", en: "Get your weekly plan", dth: "ปรับได้เองทุกเมื่อ", den: "Edit it any time" },
    { icon: Timer, th: "ฝึกพร้อมตัวจับเวลา", en: "Train with a guided timer", dth: "รู้ว่าต้องทำอะไรต่อทุกวินาที", den: "Always know what's next" },
  ];

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Wordmark />
        <nav aria-label={t("ส่วนต่าง ๆ", "Sections")} className="hidden items-center gap-8 text-[15px] text-fg-2 lg:flex">
          <a href="#how" className="hover:text-fg">{t("วิธีใช้งาน", "How it works")}</a>
          <a href="#features" className="hover:text-fg">{t("ฟีเจอร์", "Features")}</a>
          <a href="#safety" className="hover:text-fg">{t("ความปลอดภัย", "Safety")}</a>
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="rise">
            <p className="overline">{t("โค้ชคนแรกของคุณ", "Your first coach")}</p>
            <h1 className="font-display mt-3 text-[40px] font-semibold leading-[1.15] sm:text-[52px] lg:text-[60px]">
              {t("เริ่มให้ดี", "Start strong.")}
              <br />
              <span className="text-fg-2">{t("แล้วจุดไฟให้ติดทุกวัน", "Stay lit.")}</span>
            </h1>
            <p className="mt-5 max-w-[34rem] text-lg text-fg-2">
              {t(
                "แผนส่วนตัว ตัวจับเวลาที่บอกทุกขั้นตอน และเปลวไฟประจำวันที่ชวนให้กลับมา — ออกแบบมาสำหรับมือใหม่",
                "A personal plan, a guided timer and a daily flame that keeps you coming back — built for beginners.",
              )}
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <GoogleButton size="lg" />
              <a href="#features" className={buttonClass("ghost", "lg", "underline underline-offset-4")}>
                {t("ดูตัวอย่างการออกกำลังกาย", "See a sample workout")}
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2 text-sm text-fg-2">
              {[
                t("เริ่มใช้ฟรี", "Free to start"),
                t("จังหวะที่ปลอดภัยสำหรับมือใหม่", "Beginner-safe pacing"),
                t("ข้อมูลของคุณเป็นส่วนตัว", "Your data stays private"),
              ].map((x) => (
                <li key={x} className="rounded-full border border-line bg-surface-1 px-3 py-1">
                  {x}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual: illustration stage + phone mock (photography slot reserved, see VISUAL_DIRECTION §8) */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="card overflow-hidden p-3">
              <PoseThumb
                start={goblet.start}
                end={goblet.end}
                primary={goblet.primary}
                secondary={goblet.secondary}
                loop
                className="aspect-[5/4]"
                title={t.l(goblet.name)}
              />
              <div className="flex items-center justify-between px-2 pb-1 pt-3">
                <div>
                  <p className="font-display text-lg font-semibold">{t.l(goblet.name)}</p>
                  <p className="text-sm text-fg-2">{t("ต้นขาด้านหน้า · ก้น", "Quads · Glutes")}</p>
                </div>
                <Badge tone="accent">3 × 10</Badge>
              </div>
            </div>
            <div className="card absolute -bottom-8 -right-2 hidden w-[180px] rounded-[28px] p-4 text-center sm:block lg:-right-8">
              <div className="mx-auto w-fit">
                <RestRing remaining={45} total={60} size={130} label={t("พัก", "Rest")} live={false} />
              </div>
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <Flame size={20} />
                <span className="tabular font-display text-lg">12</span>
              </div>
            </div>
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-6 lg:px-8">
          <h2 className="sr-only">{t("วิธีใช้งาน", "How it works")}</h2>
          <ol className="card grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
            {steps.map((s, i) => (
              <li key={s.en} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line font-display text-fg-2">{i + 1}</span>
                <div>
                  <p className="font-display text-lg font-medium">{t(s.th, s.en)}</p>
                  <p className="text-sm text-fg-2">{t(s.dth, s.den)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-[1280px] space-y-6 px-4 pb-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="overline">{t("ทุกอย่างที่มือใหม่ต้องใช้", "Everything a beginner needs")}</p>
            <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">
              {t("รู้ว่าต้องทำอะไรต่อ ทุกครั้ง", "Always know your next move")}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <article className="card grid gap-6 p-6 sm:grid-cols-2 sm:items-center">
              <div className="grid grid-cols-2 gap-2">
                <PosePanel frame={[row.start, row.end]} pose={row.start} primary={row.primary} secondary={row.secondary} prop={row.prop} badge="1" label={t("เริ่ม", "Start")} className="aspect-[5/4]" />
                <PosePanel frame={[row.start, row.end]} pose={row.end} primary={row.primary} secondary={row.secondary} prop={row.prop} badge="2" label={t("จบ", "End")} className="aspect-[5/4]" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold">{t("ท่าชัด เห็นกล้ามเนื้อที่ใช้", "Clear moves, muscles highlighted")}</h3>
                <p className="mt-2 text-fg-2">
                  {t("ทุกท่ามีภาพท่าเริ่มและท่าจบ ขั้นตอนสั้น ๆ และข้อควรระวัง", "Every exercise shows start and end positions, short steps and safety notes.")}
                </p>
              </div>
            </article>

            <article className="card p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold">{t("แผนที่ปรับตามคุณ", "A plan that fits you")}</h3>
                <CalendarDays className="size-6 text-fg-2" aria-hidden />
              </div>
              <p className="mt-2 text-fg-2">
                {t("ตามเป้าหมาย ตารางเวลา อุปกรณ์ และข้อจำกัดที่คุณบอก", "Built from your goal, schedule, equipment and the limitations you share.")}
              </p>
              <ul className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs text-fg-2">
                {["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"].map((d, i) => (
                  <li key={d} className={`rounded-[10px] border py-3 ${[0, 2, 4, 5].includes(i) ? "border-accent/50 bg-accent-soft text-fg" : "border-line"}`}>
                    <span lang="th">{t(d, ["M", "T", "W", "T", "F", "S", "S"][i])}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="card p-6">
              <div className="flex items-center gap-3">
                <Flame size={32} />
                <h3 className="font-display text-xl font-semibold">{t("เปลวไฟประจำวัน", "Your daily flame")}</h3>
              </div>
              <p className="mt-2 text-fg-2">
                {t("ทำเควสประจำวันให้ครบก่อนเที่ยงคืน ไฟก็จะลุกต่อ", "Finish the daily quest before midnight to keep it burning.")}
              </p>
              <Tally total={3} done={2} label="2/3" className="mt-5" height="h-2.5" />
            </article>

            <article className="card grid gap-4 p-6 sm:grid-cols-2">
              <div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="size-6 text-fg-2" aria-hidden />
                  <h3 className="font-display text-xl font-semibold">{t("ถามโค้ชได้ตลอด", "Ask your coach")}</h3>
                </div>
                <p className="mt-2 text-fg-2">{t("คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์", "General guidance, not medical advice.")}</p>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Swords className="size-6 text-fg-2" aria-hidden />
                  <h3 className="font-display text-xl font-semibold">Rep Battle</h3>
                </div>
                <p className="mt-2 text-fg-2">{t("แข่งนับครั้งในเวลาที่กำหนด สนุกแบบเป็นมิตร", "Beat the clock in a friendly rep challenge.")}</p>
              </div>
            </article>
          </div>
        </section>

        {/* SAFETY */}
        <section id="safety" className="mx-auto max-w-[1280px] px-4 pb-24 sm:px-6 lg:px-8">
          <div className="card grid gap-8 p-6 sm:p-10 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <ShieldCheck className="size-8 text-fg-2" aria-hidden />
              <h2 className="font-display mt-3 text-2xl font-semibold">{t("ปลอดภัยและเป็นส่วนตัว", "Safe and private")}</h2>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
              {[
                [t("ไม่วินิจฉัยโรค", "No diagnoses"), t("ถ้าเจ็บ ให้หยุดท่านั้นและปรึกษาผู้เชี่ยวชาญ", "If something hurts, stop that movement and seek professional advice.")],
                [t("ข้อมูลของคุณ คุณควบคุม", "Your data, your control"), t("ข้อมูลอาการบาดเจ็บเห็นได้เฉพาะคุณ ส่งออกหรือลบได้", "Limitation notes are private to you. Export or delete any time.")],
                [t("กล้องไม่บังคับ", "Camera is optional"), t("ฟีเจอร์กล้องจะมาในอนาคต และจะประมวลผลบนเครื่องเป็นหลัก", "Camera features come later and will process on-device by default.")],
                [t("โภชนาการแบบทั่วไป", "General nutrition"), t("ข้อมูลเพื่อการเรียนรู้ ไม่ใช่การรักษา", "Educational ideas, not treatment.")],
              ].map(([h, p]) => (
                <li key={h} className="flex gap-3">
                  <LockKeyhole className="mt-1 size-5 shrink-0 text-fg-2" aria-hidden />
                  <div>
                    <p className="font-medium">{h}</p>
                    <p className="text-sm text-fg-2">{p}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-4 pb-24 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t("พร้อมเริ่มแล้วหรือยัง?", "Ready for your first move?")}</h2>
          <div className="mt-6 flex justify-center">
            <GoogleButton size="xl" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 py-8 text-sm text-fg-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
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
