"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Info, Repeat2 } from "lucide-react";
import { CoachMark } from "@/components/art";
import { PoseThumb } from "@/components/pose";
import { Badge, cx, Switch } from "@/components/ui";
import { useT, type L } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { byId } from "@/mock/exercises";

type Msg = { from: "me" | "coach"; text: L; swaps?: string[]; note?: L };

/** Canned sample replies — NO live AI calls in the prototype (Gemini runs server-side later). */
const SAMPLES: Record<string, Msg> = {
  knee: {
    from: "coach",
    text: {
      th: "เข้าใจครับ ลองสลับเป็นท่าที่ลดแรงกดที่เข้า เช่นด้านล่างนี้ และเคลื่อนไหวในช่วงที่ไม่เจ็บ",
      en: "Got it. Try one of these lower-knee-stress options and stay in a pain-free range.",
    },
    swaps: ["glute-bridge", "bodyweight-squat"],
    note: { th: "ถ้าเจ็บแปลบหรือเป็นต่อเนื่อง ควรปรึกษาผู้เชี่ยวชาญ", en: "If pain is sharp or keeps coming back, please see a qualified professional." },
  },
  plan: {
    from: "coach",
    text: {
      th: "แผนของคุณมี 4 วัน สลับส่วนบน–ล่าง และมีวันพักคั่น เพื่อให้กล้ามเนื้อได้ฟื้นตัว เน้น 3 เซ็ต 8–12 ครั้งตามเป้าหมายเพิ่มกล้ามเนื้อ",
      en: "Your plan has 4 days alternating upper and lower body with rest days between, so muscles can recover. 3 sets of 8–12 reps suits your muscle-building goal.",
    },
  },
  rest: {
    from: "coach",
    text: {
      th: "วันพักลองเดินเบา ๆ 20–30 นาที ยืดเหยียด หรือนอนให้พอ การพักก็เป็นส่วนหนึ่งของการฝึกครับ",
      en: "On rest days, try a 20–30 minute easy walk, gentle stretching, or simply good sleep. Recovery is part of training.",
    },
  },
  warm: {
    from: "coach",
    text: {
      th: "วอร์มอัพง่าย ๆ 5 นาที: หมุนไหล่ 30 วิ, สควอทครึ่งช่วง 10 ครั้ง, กลูทบริดจ์ 10 ครั้ง, เดินย่ำอยู่กับที่ 1 นาที",
      en: "A simple 5-minute warm-up: shoulder circles 30s, 10 half squats, 10 glute bridges, 1 minute marching in place.",
    },
  },
};
const CHIPS: { key: keyof typeof SAMPLES; label: L }[] = [
  { key: "plan", label: { th: "อธิบายแผนของฉัน", en: "Explain my plan" } },
  { key: "warm", label: { th: "วอร์มอัพแบบง่าย", en: "Easy warm-up" } },
  { key: "rest", label: { th: "วันพักทำอะไรดี", en: "Rest-day ideas" } },
  { key: "knee", label: { th: "เข่าไม่สบาย ทำท่าไหนแทน", en: "Knee-friendly swaps" } },
];

export default function CoachPage() {
  const t = useT();
  const { prefs } = usePrefs();
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "me", text: { th: "ทำลันจ์แล้วเข่าไม่ค่อยสบาย ทำท่าไหนแทนได้บ้าง?", en: "Lunges feel uncomfortable on my knees. What can I do instead?" } },
    SAMPLES.knee,
  ]);
  const [draft, setDraft] = useState("");
  const [ctx, setCtx] = useState({ plan: true, equipment: true, goal: true, limits: false });
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  const ask = (text: L, reply: Msg) => setMsgs((m) => [...m, { from: "me", text }, reply]);
  const send = () => {
    const v = draft.trim();
    if (!v) return;
    setDraft("");
    ask(
      { th: v, en: v },
      {
        from: "coach",
        text: {
          th: "(ตัวอย่าง) ในต้นแบบนี้โค้ชตอบด้วยข้อความตัวอย่างเท่านั้น เวอร์ชันจริงจะตอบจากแผนและข้อมูลที่คุณอนุญาต",
          en: "(Sample) In this prototype the coach replies with sample text only. The real version answers from your plan and the data you allow.",
        },
      },
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <section className="card flex min-h-[calc(100dvh-180px)] flex-col overflow-hidden" aria-labelledby="coach-h">
        <header className="flex items-center gap-3 border-b border-line p-4">
          <CoachMark size={40} />
          <div className="min-w-0 flex-1">
            <h1 id="coach-h" className="font-display text-xl font-semibold">{t("โค้ช", "Coach")}</h1>
            <p className="truncate text-sm text-fg-2">{t("คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์", "General guidance, not medical advice")}</p>
          </div>
          <Badge tone="warning">{t("ตัวอย่าง", "Sample")}</Badge>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          {msgs.map((m, i) =>
            m.from === "me" ? (
              <p key={i} className="ml-auto w-fit max-w-[85%] rounded-[20px] rounded-br-md bg-surface-3 px-4 py-2.5">{t.l(m.text)}</p>
            ) : (
              <div key={i} className="flex max-w-[92%] gap-3">
                <CoachMark size={28} className="mt-0.5 shrink-0" />
                <div className="space-y-3">
                  <p className="leading-relaxed">{t.l(m.text)}</p>
                  {m.swaps && (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {m.swaps.map((id) => {
                        const e = byId(id)!;
                        return (
                          <li key={id} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface-2 p-2">
                            <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} prop={e.prop} className="h-12 w-16 shrink-0 !rounded-[10px]" title={t.l(e.name)} />
                            <div className="min-w-0 flex-1">
                              <Link href={`/library/${e.id}`} className="block truncate text-sm font-medium hover:underline">{t.l(e.name)}</Link>
                              <Link href="/plan?edit=1" className="mt-0.5 inline-flex items-center gap-1 text-xs text-accent">
                                <Repeat2 className="size-3.5" aria-hidden /> {t("สลับในแผน", "Swap into plan")}
                              </Link>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {m.note && <p className="flex gap-2 text-sm text-fg-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{t.l(m.note)}</p>}
                </div>
              </div>
            ),
          )}
          <div ref={end} />
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
            {CHIPS.map((c) => (
              <button key={c.key} onClick={() => ask(c.label, SAMPLES[c.key])} className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm text-fg-2 hover:bg-surface-2 hover:text-fg">
                {t.l(c.label)}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-end gap-2"
          >
            <label className="sr-only" htmlFor="coach-input">{t("ถามโค้ช", "Ask your coach")}</label>
            <textarea
              id="coach-input"
              rows={1}
              value={draft}
              maxLength={500}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={t("ถามโค้ชได้เลย…", "Ask your coach…")}
              className="max-h-32 min-h-12 flex-1 resize-none rounded-[24px] border border-line bg-surface-2 px-4 py-3 placeholder:text-fg-3"
            />
            <button type="submit" aria-label={t("ส่ง", "Send")} disabled={!draft.trim()} className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40">
              <ArrowUp className="size-5" />
            </button>
          </form>
        </div>
      </section>

      <aside className="card h-fit p-5" aria-labelledby="ctx-h">
        <h2 id="ctx-h" className="font-display text-lg font-semibold">{t("สิ่งที่โค้ชใช้ตอบ", "What the coach can use")}</h2>
        <p className="mt-1 text-sm text-fg-2">{t("คุณเลือกได้ว่าจะแชร์อะไร", "You choose what to share")}</p>
        <ul className="mt-4 space-y-4">
          {(
            [
              ["plan", "แผนรายสัปดาห์", "Weekly plan"],
              ["equipment", "อุปกรณ์", "Equipment"],
              ["goal", "เป้าหมาย", "Goal"],
              ["limits", "ข้อจำกัด/อาการบาดเจ็บ", "Limitation notes"],
            ] as [keyof typeof ctx, string, string][]
          ).map(([k, th, en]) => (
            <li key={k} className={cx("flex items-center justify-between gap-3")}>
              <span>{t(th, en)}</span>
              <Switch checked={ctx[k]} onChange={(v) => setCtx({ ...ctx, [k]: v })} label={t(th, en)} />
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-line pt-4 text-sm text-fg-2">
          {t(
            `ข้อมูลอ่อนไหวปิดไว้เป็นค่าเริ่มต้น โค้ชจะไม่วินิจฉัยอาการ และจะแนะนำให้พบผู้เชี่ยวชาญเมื่อจำเป็น · โปรไฟล์: ${prefs.profile.displayName}`,
            `Sensitive notes are off by default. The coach won't diagnose and will suggest professional help when needed · Profile: ${prefs.profile.displayName}`,
          )}
        </p>
      </aside>
    </div>
  );
}
