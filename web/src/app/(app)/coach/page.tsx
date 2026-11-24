"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Info, Lock, Repeat2, ShieldAlert } from "lucide-react";
import { CoachMark } from "@/components/art";
import { Badge, Switch } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { useT, type L } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { byId } from "@/mock/exercises";

type Msg = { from: "me" | "coach"; text: L; swaps?: string[]; note?: L; error?: boolean };

const HISTORY_KEY = "fitness-ai:coach-history"; // browser-only (sessionStorage) — never stored in our database
const COACH_MIN_AGE = 18; // Gemini API terms (Docs/RESEARCH.md R-04); also enforced by /api/coach
const ERR_MARK = "\n\u0000ERR"; // appended by the route if the upstream stream breaks

const ERRORS: Record<string, L> = {
  age: { th: "โค้ช AI เปิดให้ผู้ใช้อายุ 18 ปีขึ้นไปเท่านั้น", en: "The AI coach is for users aged 18 and over." },
  limit: { th: "วันนี้ถามครบโควตาแล้ว พรุ่งนี้มาคุยกันใหม่นะ", en: "You've reached today's question limit. Come back tomorrow." },
  busy: { th: "โค้ชไม่ว่างชั่วคราว ลองใหม่อีกสักครู่", en: "The coach is busy right now. Please try again shortly." },
  not_configured: { th: "ยังไม่ได้ตั้งค่าโค้ช AI บนเซิร์ฟเวอร์ (เดโม)", en: "The AI coach isn't configured on the server yet (demo)." },
  unauthenticated: { th: "กรุณาเข้าสู่ระบบอีกครั้ง", en: "Please sign in again." },
  invalid: { th: "ข้อความไม่ถูกต้อง (ไม่เกิน 500 ตัวอักษร)", en: "Invalid message (500 characters max)." },
  failed: { th: "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง", en: "Something went wrong. Please try again." },
};

/** Canned replies — used only in demo mode (no Supabase configured). */
const SAMPLES: Record<string, Msg> = {
  knee: {
    from: "coach",
    text: {
      th: "เข้าใจครับ ลองสลับเป็นท่าที่ลดแรงกดที่เข้า เช่นด้านล่างนี้ และเคลื่อนไหวในช่วงที่ไม่เจ็บ",
      en: "Got it. Try one of these lower-knee-stress options and stay in a pain-free range.",
    },
    swaps: ["glute-bridge", "romanian-deadlift"],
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

const plain = (s: string): L => ({ th: s, en: s });

export default function CoachPage() {
  const t = useT();
  const { prefs, real, synced } = usePrefs();
  const [msgs, setMsgs] = useState<Msg[]>(() =>
    real
      ? []
      : [
          { from: "me", text: { th: "ทำลันจ์แล้วเข่าไม่ค่อยสบาย ทำท่าไหนแทนได้บ้าง?", en: "Lunges feel uncomfortable on my knees. What can I do instead?" } },
          SAMPLES.knee,
        ],
  );
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [restored, setRestored] = useState(!real); // don't persist before the saved history is read back
  const [share, setShare] = useState({ plan: true, equipment: true, goal: true });
  const end = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const locked = real && synced && (prefs.profile.age ?? 0) < COACH_MIN_AGE;
  const waiting = real && !synced;

  // restore this tab's history (real mode only)
  useEffect(() => {
    if (!real) return;
    try {
      const raw = window.sessionStorage.getItem(HISTORY_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setMsgs(JSON.parse(raw) as Msg[]);
    } catch {
      /* storage unavailable — history stays in memory */
    }
    setRestored(true);
    return () => abort.current?.abort();
  }, [real]);
  useEffect(() => {
    if (!real || busy || !restored) return;
    try {
      window.sessionStorage.setItem(HISTORY_KEY, JSON.stringify(msgs.filter((m) => !m.error).slice(-20)));
    } catch {
      /* storage unavailable */
    }
  }, [msgs, real, busy, restored]);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  const askLive = async (q: string) => {
    if (busy || locked || waiting) return;
    const history = msgs
      .filter((m) => !m.error && m.text.en.trim())
      .slice(-6)
      .map((m) => ({ role: m.from === "me" ? "user" : "model", text: m.text.en.slice(0, 1500) }));
    setMsgs((m) => [...m, { from: "me", text: plain(q) }, { from: "coach", text: plain("") }]);
    setBusy(true);
    const patchLast = (fn: (prev: Msg) => Msg) => setMsgs((m) => [...m.slice(0, -1), fn(m[m.length - 1])]);
    const ac = new AbortController();
    abort.current = ac;
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: q, locale: prefs.locale, history, share }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) {
        const code = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "failed";
        patchLast(() => ({ from: "coach", text: ERRORS[code] ?? ERRORS.failed, error: true }));
        if (code === "limit") setRemaining(0);
        return;
      }
      const left = res.headers.get("x-ai-remaining");
      if (left !== null) setRemaining(Number(left));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const broken = acc.includes(ERR_MARK);
        const text = acc.replace(ERR_MARK, "");
        patchLast((prev) => ({ ...prev, text: plain(text), ...(broken ? { note: ERRORS.failed } : {}) }));
      }
      if (!acc.replace(ERR_MARK, "").trim()) patchLast(() => ({ from: "coach", text: ERRORS.failed, error: true }));
    } catch (e) {
      if ((e as Error).name !== "AbortError") patchLast(() => ({ from: "coach", text: ERRORS.failed, error: true }));
    } finally {
      setBusy(false);
    }
  };

  const chip = (c: (typeof CHIPS)[number]) =>
    real ? void askLive(t.l(c.label)) : setMsgs((m) => [...m, { from: "me", text: c.label }, SAMPLES[c.key]]);
  const send = () => {
    const v = draft.trim();
    if (!v || busy) return;
    setDraft("");
    if (real) return void askLive(v);
    setMsgs((m) => [
      ...m,
      { from: "me", text: plain(v) },
      {
        from: "coach",
        text: {
          th: "(ตัวอย่าง) โหมดเดโมนี้ยังไม่ได้เชื่อมเซิร์ฟเวอร์ โค้ชจึงตอบด้วยข้อความตัวอย่าง",
          en: "(Sample) This demo mode has no server connected, so the coach replies with sample text.",
        },
      },
    ]);
  };
  const clear = () => {
    setMsgs([]);
    try {
      window.sessionStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
  };

  if (locked) {
    return (
      <section className="card mx-auto max-w-xl p-8 text-center" aria-labelledby="coach-lock-h">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-surface-3 ring-1 ring-line">
          <Lock className="size-6 text-fg-2" aria-hidden />
        </span>
        <h1 id="coach-lock-h" className="font-display mt-5 text-2xl font-semibold">{t("โค้ช AI สำหรับอายุ 18 ปีขึ้นไป", "AI coach is 18+")}</h1>
        <p className="mt-3 text-fg-2">
          {t(
            "บริการ AI ที่เราใช้กำหนดให้ผู้ใช้ต้องอายุ 18 ปีขึ้นไป แต่คุณยังใช้แผน คลังท่า และชาเลนจ์ได้ครบทุกอย่าง",
            "The AI service we use requires users to be 18 or older. Your plan, library and challenges still work fully.",
          )}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/plan" className="btn-primary inline-flex h-11 items-center rounded-full px-5 font-semibold">{t("ไปที่แผน", "Go to plan")}</Link>
          <Link href="/library" className="inline-flex h-11 items-center rounded-full border border-line px-5 hover:bg-surface-2">{t("คลังท่า", "Library")}</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <section className="card flex min-h-[calc(100dvh-180px)] flex-col overflow-hidden" aria-labelledby="coach-h">
        <header className="flex items-center gap-3 border-b border-line p-4">
          <CoachMark size={40} />
          <div className="min-w-0 flex-1">
            <h1 id="coach-h" className="font-display text-xl font-semibold">{t("โค้ช", "Coach")}</h1>
            <p className="truncate text-sm text-fg-2">{t("คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์", "General guidance, not medical advice")}</p>
          </div>
          {real ? (
            remaining !== null && <Badge tone={remaining > 3 ? "neutral" : "warning"}>{t(`เหลือ ${remaining} คำถาม`, `${remaining} left today`)}</Badge>
          ) : (
            <Badge tone="warning">{t("ตัวอย่าง", "Sample")}</Badge>
          )}
        </header>

        {real && (
          <p role="note" className="flex gap-2 border-b border-line bg-surface-2/60 px-4 py-2.5 text-sm text-fg-2">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            {t(
              "เดโมนี้ใช้ Gemini รุ่นฟรี ข้อความอาจถูก Google ตรวจทานเพื่อพัฒนาบริการ — อย่าพิมพ์ชื่อ ข้อมูลส่วนตัว หรือข้อมูลสุขภาพ",
              "This demo uses Gemini's free tier; messages may be reviewed by Google to improve its services — don't type names, personal or health details.",
            )}
          </p>
        )}

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-busy={busy}>
          {real && msgs.length === 0 && (
            <div className="mx-auto max-w-sm pt-10 text-center text-fg-2">
              <CoachMark size={56} className="mx-auto" />
              <p className="mt-4">{t("ถามเรื่องท่าออกกำลังกาย การพัก หรือแผนของคุณได้เลย", "Ask about exercises, recovery or your plan.")}</p>
            </div>
          )}
          {msgs.map((m, i) =>
            m.from === "me" ? (
              <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-[20px] rounded-br-md bg-surface-3 px-4 py-2.5">{t.l(m.text)}</p>
            ) : (
              <div key={i} className="flex max-w-[92%] gap-3">
                <CoachMark size={28} className="mt-0.5 shrink-0" />
                <div className="space-y-3">
                  {m.text.en === "" && busy && i === msgs.length - 1 ? (
                    <p className="flex items-center gap-1.5 py-2" aria-label={t("โค้ชกำลังพิมพ์", "Coach is typing")}>
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="size-2 animate-pulse rounded-full bg-fg-3 motion-reduce:animate-none" style={{ animationDelay: `${d * 150}ms` }} />
                      ))}
                    </p>
                  ) : (
                    <p className={m.error ? "leading-relaxed text-fg-2" : "whitespace-pre-wrap leading-relaxed"}>{t.l(m.text)}</p>
                  )}
                  {m.swaps && (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {m.swaps.map((id) => {
                        const e = byId(id);
                        if (!e) return null;
                        return (
                          <li key={id} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface-2 p-2">
                            <ExerciseVisual e={e} mode="ghost" className="h-12 w-16 shrink-0 !rounded-[10px]" />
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
              <button
                key={c.key}
                onClick={() => chip(c)}
                disabled={busy || waiting}
                className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm text-fg-2 hover:bg-surface-2 hover:text-fg disabled:opacity-40"
              >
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
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={t("ถามโค้ชได้เลย…", "Ask your coach…")}
              className="max-h-32 min-h-12 flex-1 resize-none rounded-[24px] border border-line bg-surface-2 px-4 py-3 placeholder:text-fg-3"
            />
            <button
              type="submit"
              aria-label={t("ส่ง", "Send")}
              disabled={!draft.trim() || busy || waiting}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40"
            >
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
              ["plan", "ชื่อท่าในแผนสัปดาห์นี้", "Exercises in this week's plan"],
              ["equipment", "อุปกรณ์", "Equipment"],
              ["goal", "เป้าหมาย", "Goal"],
            ] as [keyof typeof share, string, string][]
          ).map(([k, th, en]) => (
            <li key={k} className="flex items-center justify-between gap-3">
              <span>{t(th, en)}</span>
              <Switch checked={share[k]} onChange={(v) => setShare({ ...share, [k]: v })} label={t(th, en)} />
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-line pt-4 text-sm text-fg-2">
          {t(
            "ไม่ส่งชื่อ อายุ ข้อมูลร่างกาย หรือข้อจำกัด/อาการบาดเจ็บของคุณให้ AI เลย โค้ชจะไม่วินิจฉัยอาการ และจะแนะนำให้พบผู้เชี่ยวชาญเมื่อจำเป็น",
            "Your name, age, body metrics and limitation notes are never sent to the AI. The coach won't diagnose and will suggest professional help when needed.",
          )}
        </p>
        {real && (
          <p className="mt-3 text-xs text-fg-3">
            {t("ประวัติแชทเก็บไว้ในแท็บเบราว์เซอร์นี้เท่านั้น", "Chat history stays in this browser tab only.")}{" "}
            <button onClick={clear} className="underline hover:text-fg">{t("ล้างแชท", "Clear chat")}</button>
          </p>
        )}
      </aside>
    </div>
  );
}
