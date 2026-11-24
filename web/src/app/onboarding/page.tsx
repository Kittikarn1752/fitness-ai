"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { EquipmentIcon, Wordmark } from "@/components/art";
import { LangToggle } from "@/components/shell";
import { Button, ButtonLink, Chip, cx, Stepper, Tally } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { usePrefs, type Experience, type Goal, type Profile } from "@/lib/prefs";
import { EQUIPMENT_LABEL, GROUP_LABEL, type MuscleGroup } from "@/mock/exercises";
import { DOW } from "@/mock/plan";
import { EQUIPMENT_CHOICES, LIMITATIONS } from "@/mock/profile";
import { MIN_AGE, type OnboardingInput } from "@/lib/profile-schema";
import { saveOnboarding } from "@/server/profile";

const STEPS = 7;

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-sm text-danger" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-sm text-fg-2">{hint}</span>
      ) : null}
    </label>
  );
}

function NumberInput({
  value,
  onChange,
  invalid,
  suffix,
  min,
  max,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  invalid?: boolean;
  suffix: string;
  min: number;
  max: number;
}) {
  return (
    <span
      className={cx(
        "flex h-12 items-center rounded-[var(--radius-btn)] border bg-surface-2 px-4 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus)]",
        invalid ? "border-danger" : "border-line",
      )}
    >
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value ?? ""}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="tabular w-full bg-transparent text-lg outline-none"
      />
      <span className="text-fg-2">{suffix}</span>
    </span>
  );
}

export default function Onboarding() {
  const t = useT();
  const router = useRouter();
  const { prefs, ready, set, real } = usePrefs();
  const [step, setStep] = useState(0);
  const [bodyConsent, setBodyConsent] = useState(false);
  const [healthConsent, setHealthConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Profile>(prefs.profile);
  const [loaded, setLoaded] = useState(false);
  if (ready && !loaded) {
    setLoaded(true);
    setDraft(prefs.profile);
  }
  const up = (patch: Partial<Profile>) => setDraft((d) => ({ ...d, ...patch }));
  const toggle = (key: "muscles" | "equipment" | "limitations", id: string) =>
    setDraft((d) => {
      const has = d[key].includes(id);
      let next = has ? d[key].filter((x) => x !== id) : [...d[key], id];
      if (key === "equipment" && id === "bodyweight" && !has) next = ["bodyweight", ...next.filter((x) => x === "mat")];
      return { ...d, [key]: next };
    });

  const ageErr =
    draft.age !== null && draft.age < MIN_AGE
      ? t("ขออภัย แอปนี้สำหรับผู้ที่อายุ 13 ปีขึ้นไป", "Sorry, this app is for people aged 13 and over")
      : draft.age !== null && draft.age > 100
        ? t("กรอกอายุระหว่าง 13–100 ปี", "Enter an age between 13 and 100")
        : null;
  const nameOk = draft.displayName.trim().length > 0 && draft.displayName.trim().length <= 20;
  const hErr = draft.heightCm !== null && (draft.heightCm < 100 || draft.heightCm > 230) ? t("กรอกส่วนสูงระหว่าง 100–230 ซม.", "Enter a height between 100 and 230 cm") : null;
  const wErr = draft.weightKg !== null && (draft.weightKg < 30 || draft.weightKg > 250) ? t("กรอกน้ำหนักระหว่าง 30–250 กก.", "Enter a weight between 30 and 250 kg") : null;

  const canNext =
    (step !== 1 || (nameOk && !ageErr && !!draft.age && (!bodyConsent || (!hErr && !wErr && !!draft.heightCm && !!draft.weightKg)))) &&
    (step !== 5 || draft.muscles.length > 0) &&
    (step !== 6 || draft.equipment.length > 0);

  if (ready && !prefs.signedIn) {
    return (
      <main id="main" className="grid min-h-dvh place-items-center p-6">
        <div className="card max-w-md p-8 text-center">
          <h1 className="font-display text-2xl font-semibold">{t("กรุณาเข้าสู่ระบบก่อน", "Please sign in first")}</h1>
          <ButtonLink href="/" className="mt-6">
            {t("ไปหน้าแรก", "Go to the showcase")}
          </ButtonLink>
        </div>
      </main>
    );
  }

  const finish = async () => {
    const profile: Profile = {
      ...draft,
      name: draft.displayName.trim(),
      displayName: draft.displayName.trim(),
      heightCm: bodyConsent ? draft.heightCm : null,
      weightKg: bodyConsent ? draft.weightKg : null,
      limitations: healthConsent ? draft.limitations : [],
      limitationsNote: healthConsent ? draft.limitationsNote : "",
    };
    if (real) {
      setSaving(true);
      setSaveError(null);
      const res = await saveOnboarding({
        displayName: profile.displayName,
        age: profile.age ?? 0,
        gender: profile.gender ?? null,
        goal: profile.goal,
        experience: profile.experience,
        pushups: profile.pushups,
        frequency: profile.frequency,
        weekStart: profile.weekStart,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Bangkok",
        muscles: profile.muscles as OnboardingInput["muscles"],
        equipment: profile.equipment as OnboardingInput["equipment"],
        bodyConsent,
        heightCm: profile.heightCm,
        weightKg: profile.weightKg,
        healthConsent,
        limitations: profile.limitations as OnboardingInput["limitations"],
        limitationsNote: profile.limitationsNote,
      });
      setSaving(false);
      if (!res.ok) {
        setSaveError(t("บันทึกไม่สำเร็จ ลองอีกครั้ง", "Could not save, please try again"));
        return;
      }
    }
    set({ profile, onboarded: true, tourSeen: false, planOrder: {} });
    router.push("/home");
  };

  const titles: [string, string][] = [
    ["เป้าหมายของคุณคืออะไร?", "What's your goal?"],
    ["ข้อมูลพื้นฐาน", "A few basics"],
    ["ตอนนี้คุณฟิตแค่ไหน?", "Where are you starting from?"],
    ["มีส่วนไหนที่ต้องระวังไหม?", "Anything we should go easy on?"],
    ["ตารางเวลาของคุณ", "Your schedule"],
    ["อยากเน้นส่วนไหน?", "What do you want to focus on?"],
    ["คุณมีอุปกรณ์อะไรบ้าง?", "What equipment do you have?"],
  ];

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        <LangToggle />
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 pb-32 sm:px-6">
        <div className="mt-2 flex items-center justify-between text-sm text-fg-2">
          <span>
            {t("ขั้นที่", "Step")} <span className="tabular">{step + 1}</span> / {STEPS}
          </span>
          <span>{t("ใช้เวลาประมาณ 2 นาที", "About 2 minutes")}</span>
        </div>
        <Tally total={STEPS} done={step} current={step} label={t("ความคืบหน้า", "Progress")} className="mt-3" />

        <section key={step} className="rise mt-10" aria-labelledby="ob-title">
          <h1 id="ob-title" className="font-display text-3xl font-semibold sm:text-4xl">
            {t(...titles[step])}
          </h1>

          {step === 0 && (
            <div className="mt-8 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="ob-title">
              {(
                [
                  ["lose", "ลดน้ำหนัก", "Lose weight", "ขยับสม่ำเสมอ สร้างนิสัย", "Move regularly, build the habit"],
                  ["build", "เพิ่มกล้ามเนื้อ", "Build muscle", "แข็งแรงขึ้นทีละนิด", "Get stronger, step by step"],
                  ["maintain", "รักษาความฟิต", "Stay fit", "สมดุลและต่อเนื่อง", "Balanced and consistent"],
                ] as [Goal, string, string, string, string][]
              ).map(([v, th, en, dth, den]) => (
                <button
                  key={v}
                  role="radio"
                  aria-checked={draft.goal === v}
                  onClick={() => up({ goal: v })}
                  className={cx(
                    "card p-5 text-left transition-colors",
                    draft.goal === v ? "!border-accent bg-accent-soft" : "hover:bg-surface-2",
                  )}
                >
                  <span className="font-display block text-xl font-semibold">{t(th, en)}</span>
                  <span className="mt-1 block text-sm text-fg-2">{t(dth, den)}</span>
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="mt-8 space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("ชื่อที่ให้แสดง", "Display name")} hint={t("ใช้ในแอปและกระดานผู้นำ (ถ้าคุณเลือกแสดง)", "Shown in the app and, if you opt in, the leaderboard")}>
                  <input
                    value={draft.displayName}
                    maxLength={20}
                    onChange={(e) => up({ displayName: e.target.value })}
                    className="h-12 w-full rounded-[var(--radius-btn)] border border-line bg-surface-2 px-4 text-lg"
                  />
                </Field>
                <Field label={t("อายุ", "Age")} error={ageErr} hint={t("ต้องอายุ 13 ปีขึ้นไป · โค้ช AI ใช้ได้เมื่ออายุ 18 ปีขึ้นไป", "13+ to use the app · AI coach from 18+")}>
                  <NumberInput value={draft.age} onChange={(v) => up({ age: v })} invalid={!!ageErr} suffix={t("ปี", "yrs")} min={13} max={100} />
                </Field>
              </div>
              <Field label={t("เพศ (ไม่บังคับ)", "Gender (optional)")} hint={t("ไม่มีผลต่อแผน และไม่ส่งให้ AI · แก้ได้ภายหลังในหน้าตั้งค่า", "Doesn't change your plan and is never sent to the AI · editable later in Settings")}>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t("เพศ", "Gender")}>
                  {(
                    [
                      { value: "male", label: t("ชาย", "Male") },
                      { value: "female", label: t("หญิง", "Female") },
                      { value: "unspecified", label: t("ไม่ระบุ", "Prefer not to say") },
                    ] as const
                  ).map((o) => (
                    <Chip key={o.value} selected={draft.gender === o.value} onClick={() => up({ gender: draft.gender === o.value ? null : o.value })}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </Field>

              <div className="card p-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={bodyConsent} onChange={(e) => setBodyConsent(e.target.checked)} className="mt-1 size-5 accent-[var(--accent)]" />
                  <span>
                    <span className="font-medium">{t("ยินยอมให้เก็บส่วนสูงและน้ำหนัก (ไม่บังคับ)", "I agree to store my height and weight (optional)")}</span>
                    <span className="mt-1 block text-sm text-fg-2">
                      {t("ใช้ปรับความหนักของแผนเท่านั้น เห็นได้เฉพาะคุณ ลบได้ทุกเมื่อ และไม่ส่งให้ AI", "Only used to pitch your plan. Only you can see it, you can delete it any time, and it is never sent to the AI.")}
                    </span>
                  </span>
                </label>
                {bodyConsent && (
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <Field label={t("ส่วนสูง", "Height")} error={hErr}>
                      <NumberInput value={draft.heightCm} onChange={(v) => up({ heightCm: v })} invalid={!!hErr} suffix={t("ซม.", "cm")} min={100} max={230} />
                    </Field>
                    <Field label={t("น้ำหนัก", "Weight")} error={wErr}>
                      <NumberInput value={draft.weightKg} onChange={(v) => up({ weightKg: v })} invalid={!!wErr} suffix={t("กก.", "kg")} min={30} max={250} />
                    </Field>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-8 space-y-8">
              <div>
                <p className="mb-3 font-medium">{t("ประสบการณ์ออกกำลังกาย", "Training experience")}</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["new", "เพิ่งเริ่ม", "Brand new"],
                      ["some", "เคยบ้าง", "A little"],
                      ["regular", "ทำเป็นประจำ", "Regularly"],
                    ] as [Experience, string, string][]
                  ).map(([v, th, en]) => (
                    <Chip key={v} selected={draft.experience === v} onClick={() => up({ experience: v })}>
                      {t(th, en)}
                    </Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1 font-medium">{t("วิดพื้นติดกันได้กี่ครั้ง?", "How many push-ups in a row?")}</p>
                <p className="mb-3 text-sm text-fg-2">{t("ตอบตามจริง ไม่มีคำตอบผิด", "Be honest — there's no wrong answer.")}</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["0", "ยังทำไม่ได้", "Can't yet"],
                      ["1-5", "1–5", "1–5"],
                      ["6-15", "6–15", "6–15"],
                      ["16+", "16+", "16+"],
                      ["unsure", "ไม่แน่ใจ", "Not sure"],
                    ] as [Profile["pushups"], string, string][]
                  ).map(([v, th, en]) => (
                    <Chip key={v} selected={draft.pushups === v} onClick={() => up({ pushups: v })}>
                      {t(th, en)}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-8 space-y-6">
              <p className="card flex gap-3 p-4 text-sm text-fg-2">
                <LockKeyhole className="mt-0.5 size-5 shrink-0" aria-hidden />
                {t(
                  "ข้อมูลนี้เป็นข้อมูลอ่อนไหว ใช้เพื่อเลือกท่าที่เหมาะเท่านั้น เห็นได้เฉพาะคุณ และแก้ไขหรือลบได้ทุกเมื่อ แอปไม่วินิจฉัยอาการ",
                  "This is sensitive. It's only used to choose suitable moves, only you can see it, and you can edit or delete it any time. The app does not diagnose.",
                )}
              </p>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={healthConsent} onChange={(e) => setHealthConsent(e.target.checked)} className="mt-1 size-5 accent-[var(--accent)]" />
                <span className="font-medium">{t("ยินยอมให้เก็บข้อมูลข้อจำกัด/อาการบาดเจ็บ เพื่อเลือกท่าที่เหมาะ (ไม่บังคับ)", "I agree to store my limitations to choose suitable moves (optional)")}</span>
              </label>
              <div className={cx("flex flex-wrap gap-2", !healthConsent && "pointer-events-none opacity-40")} aria-disabled={!healthConsent}>
                {LIMITATIONS.map((l) => (
                  <Chip key={l.id} selected={draft.limitations.includes(l.id)} onClick={() => toggle("limitations", l.id)}>
                    {t.l(l.label)}
                  </Chip>
                ))}
              </div>
              <Chip
                selected={!healthConsent || draft.limitations.length === 0}
                onClick={() => {
                  up({ limitations: [], limitationsNote: "" });
                  setHealthConsent(false);
                }}
              >
                {t("ไม่มี / ไม่ขอระบุ", "None / prefer not to say")}
              </Chip>
              {healthConsent && draft.limitations.includes("other") && (
                <Field label={t("อธิบายสั้น ๆ (ไม่บังคับ)", "Short note (optional)")}>
                  <textarea
                    value={draft.limitationsNote}
                    onChange={(e) => up({ limitationsNote: e.target.value })}
                    maxLength={160}
                    rows={2}
                    className="w-full rounded-[var(--radius-btn)] border border-line bg-surface-2 p-3"
                  />
                </Field>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="mt-8 space-y-8">
              <div>
                <p className="mb-3 font-medium">{t("ออกกำลังกายกี่วันต่อสัปดาห์?", "Workouts per week")}</p>
                <Stepper value={draft.frequency} min={1} max={7} onChange={(v) => up({ frequency: v })} label={t("วันต่อสัปดาห์", "Days per week")} suffix={t("วัน", "days")} />
                {draft.frequency >= 6 && (
                  <p className="mt-2 text-sm text-fg-2">{t("วันที่เกิน 4 วันจะเป็นวันยืดเหยียดเบา ๆ เพื่อให้ร่างกายได้ฟื้นตัว", "Days beyond 4 become light mobility days so you can recover.")}</p>
                )}
              </div>
              <div>
                <p className="mb-3 font-medium">{t("สัปดาห์เริ่มวันไหน?", "First day of the week")}</p>
                <div className="flex gap-2">
                  <Chip selected={draft.weekStart === "mon"} onClick={() => up({ weekStart: "mon" })}>
                    {t.l(DOW[0])}
                  </Chip>
                  <Chip selected={draft.weekStart === "sun"} onClick={() => up({ weekStart: "sun" })}>
                    {t.l(DOW[6])}
                  </Chip>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="mt-8">
              <p className="mb-3 text-fg-2">{t("เลือกได้หลายข้อ", "Choose as many as you like")}</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(GROUP_LABEL) as MuscleGroup[]).map((g) => (
                  <Chip key={g} selected={draft.muscles.includes(g)} onClick={() => toggle("muscles", g)}>
                    {t.l(GROUP_LABEL[g])}
                  </Chip>
                ))}
              </div>
              {draft.muscles.length === 0 && <p className="mt-3 text-sm text-warning">{t("เลือกอย่างน้อย 1 ข้อ", "Pick at least one")}</p>}
            </div>
          )}

          {step === 6 && (
            <div className="mt-8">
              <p className="mb-3 text-fg-2">{t("เลือกได้หลายข้อ แก้ไขภายหลังได้ในการตั้งค่า", "Choose all that apply — you can edit this later in Settings")}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {EQUIPMENT_CHOICES.map((id) => {
                  const on = draft.equipment.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle("equipment", id)}
                      className={cx("card flex items-center gap-3 p-4 text-left transition-colors", on ? "!border-accent bg-accent-soft" : "hover:bg-surface-2")}
                    >
                      <EquipmentIcon id={id} className="size-6 text-fg-2" />
                      <span className="font-medium">{t.l(EQUIPMENT_LABEL[id])}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-fg-2">
                {t("เลือก “ไม่มีอุปกรณ์” ถ้าจะฝึกด้วยน้ำหนักตัวอย่างเดียว (เลือกเสื่อเพิ่มได้)", "Pick “No equipment” to train with bodyweight only (you can still add a mat).")}
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" size="lg" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
            <ArrowLeft className="size-5" aria-hidden />
            {t("ย้อนกลับ", "Back")}
          </Button>
          {step < STEPS - 1 ? (
            <Button size="lg" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
              {t("ถัดไป", "Next")}
              <ArrowRight className="size-5" aria-hidden />
            </Button>
          ) : (
            <Button size="lg" onClick={finish} disabled={!canNext || saving} aria-busy={saving}>
              {saving ? t("กำลังบันทึก…", "Saving…") : t("สร้างแผนของฉัน", "Create my plan")}
            </Button>
          )}
        </div>
        {saveError && (
          <p role="alert" className="mx-auto max-w-3xl px-4 pb-3 text-sm text-danger sm:px-6">
            {saveError}
          </p>
        )}
      </footer>
    </div>
  );
}
