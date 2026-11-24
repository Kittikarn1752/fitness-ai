"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Check, Download, LockKeyhole, LogOut, PlayCircle, Trash2 } from "lucide-react";
import { EquipmentIcon, Flame } from "@/components/art";
import { Avatar } from "@/components/shell";
import { Button, Chip, cx, Dialog, Segmented, Stepper, Switch } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { STORAGE_KEY, usePrefs, type Goal, type Locale, type ThemeId } from "@/lib/prefs";
import { MIN_AGE } from "@/lib/profile-schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { deleteMyAccount, exportMyData } from "@/server/account";
import { EQUIPMENT_LABEL } from "@/mock/exercises";
import { DOW } from "@/mock/plan";
import { EQUIPMENT_CHOICES, LIMITATIONS } from "@/mock/profile";

function Section({ id, title, desc, children }: { id: string; title: string; desc?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="card scroll-mt-24 p-5 sm:p-6">
      <h2 id={`${id}-h`} className="font-display text-xl font-semibold">{title}</h2>
      {desc && <p className="mt-1 text-sm text-fg-2">{desc}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

const THEMES: { id: ThemeId; name: string; th: string; en: string; sw: string[] }[] = [
  { id: "obsidian", name: "Obsidian Performance", th: "เข้ม นิ่ง มั่นใจ", en: "Dark, calm, confident", sw: ["#08080a", "#18181b", "#ff7a33", "#ffc061"] },
  { id: "wellness", name: "Pure Wellness", th: "สว่าง โปร่ง สบายตา", en: "Light, airy, easy", sw: ["#f6f8f7", "#ffffff", "#0b7a7c", "#2f6bbf"] },
  { id: "neon", name: "Neon Energy", th: "สนุก มีพลัง", en: "Playful, high energy", sw: ["#0e0a1f", "#211a42", "#4c8dff", "#ff3ea5"] },
];

export default function SettingsPage() {
  const t = useT();
  const router = useRouter();
  const { prefs, set, setProfile, reset } = usePrefs();
  const p = prefs.profile;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [ageDraft, setAgeDraft] = useState<string | null>(null); // null = show the saved age
  const ageText = ageDraft ?? (p.age === null ? "" : String(p.age));
  const ageNum = Number(ageText);
  const ageErr = ageText === "" ? null : !Number.isInteger(ageNum) || ageNum < MIN_AGE ? t("ต้องอายุ 13 ปีขึ้นไป", "Must be 13 or older") : ageNum > 100 ? t("กรอกอายุระหว่าง 13–100 ปี", "Enter an age between 13 and 100") : null;
  const [account, setAccount] = useState<{ busy?: "export" | "delete"; error?: string }>({});
  const real = isSupabaseConfigured();
  const flip = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const download = (data: unknown, name: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportData = async () => {
    if (!real) return download({ note: "Fitness AI prototype — mock data export", profile: p, prefs: { theme: prefs.theme, locale: prefs.locale } }, "fitness-ai-prototype-export.json");
    setAccount({ busy: "export" });
    const r = await exportMyData();
    if (!r.ok) return setAccount({ error: t("ส่งออกข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง", "Export failed. Please try again.") });
    download(r.data, `fitness-ai-export-${new Date().toISOString().slice(0, 10)}.json`);
    setAccount({});
  };
  const deleteAccount = async () => {
    if (!real) {
      reset();
      router.push("/");
      return;
    }
    setAccount({ busy: "delete" });
    const r = await deleteMyAccount(deletePhrase.trim());
    if (!r.ok) return setAccount({ error: t("ลบบัญชีไม่สำเร็จ ข้อมูลของคุณยังอยู่ครบ ลองใหม่อีกครั้ง", "Deletion failed — your data is unchanged. Please try again.") });
    try {
      window.sessionStorage.removeItem("fitness-ai:coach-history");
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    // A full reload on purpose (not router.push): drops every provider's in-memory copy of the deleted user's data.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/?deleted=1");
  };

  const index = [
    ["appearance", "รูปลักษณ์", "Appearance"],
    ["language", "ภาษา", "Language"],
    ["profile", "ข้อมูลส่วนตัว", "Personal info"],
    ["training", "การฝึก", "Training"],
    ["equipment", "อุปกรณ์", "Equipment"],
    ["privacy", "ความเป็นส่วนตัว", "Privacy"],
    ["account", "บัญชี", "Account"],
  ];

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <Avatar size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold">{prefs.locale === "th" ? p.name : p.displayName}</h1>
          <p className="text-fg-2">
            {t({ lose: "ลดน้ำหนัก", build: "เพิ่มกล้ามเนื้อ", maintain: "รักษาความฟิต" }[p.goal], { lose: "Lose weight", build: "Build muscle", maintain: "Stay fit" }[p.goal])} ·{" "}
            {t(`${p.frequency} วัน/สัปดาห์`, `${p.frequency} days/week`)}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5">
          <Flame size={18} animate={false} /> <span className="tabular">12</span>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label={t("หมวดการตั้งค่า", "Settings sections")} className="hidden lg:block">
          <ul className="sticky top-24 space-y-1">
            {index.map(([id, th, en]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-[var(--radius-btn)] px-3 py-2 text-fg-2 hover:bg-surface-2 hover:text-fg">{t(th, en)}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          <Section id="appearance" title={t("ธีม", "Theme")} desc={t("เปลี่ยนทันทีทั้งแอป", "Changes apply instantly")}>
            <div className="grid gap-3 sm:grid-cols-3">
              {THEMES.map((th) => {
                const on = prefs.theme === th.id;
                return (
                  <button
                    key={th.id}
                    aria-pressed={on}
                    onClick={() => set({ theme: th.id })}
                    className={cx("relative rounded-[var(--radius-card)] border p-4 text-left transition-colors", on ? "border-accent ring-1 ring-accent" : "border-line hover:bg-surface-2")}
                  >
                    <span className="flex gap-1.5">
                      {th.sw.map((c) => (
                        <span key={c} className="size-7 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="font-display mt-3 block font-semibold">{th.name}</span>
                    <span className="text-sm text-fg-2">{t(th.th, th.en)}</span>
                    {on && <Check className="absolute right-3 top-3 size-5 text-accent" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section id="language" title={t("ภาษา", "Language")}>
            <Segmented<Locale> label={t("ภาษา", "Language")} value={prefs.locale} onChange={(v) => set({ locale: v })} options={[{ value: "th", label: "ไทย" }, { value: "en", label: "English" }]} />
          </Section>

          <Section id="profile" title={t("ข้อมูลส่วนตัว", "Personal info")} desc={t("แก้ได้เสมอถ้ากรอกผิด · ไม่ส่งให้ AI", "Fix it any time · never sent to the AI")}>
            <div className="space-y-5">
              <label className="flex flex-wrap items-center justify-between gap-3">
                <span>{t("อายุ", "Age")}</span>
                <span className="flex items-center gap-2">
                  <input
                    inputMode="numeric"
                    value={ageText}
                    aria-invalid={!!ageErr || undefined}
                    aria-describedby="age-help"
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9]/g, "").slice(0, 3);
                      setAgeDraft(v);
                      const n = Number(v);
                      if (v && Number.isInteger(n) && n >= MIN_AGE && n <= 100) setProfile({ age: n });
                    }}
                    onBlur={() => setAgeDraft(null)}
                    className={cx("h-11 w-24 rounded-full border bg-surface-2 px-4 text-center tabular", ageErr ? "border-danger" : "border-line")}
                  />
                  <span className="text-fg-2">{t("ปี", "yrs")}</span>
                </span>
              </label>
              <p id="age-help" className={cx("-mt-3 text-sm", ageErr ? "text-danger" : "text-fg-3")} role={ageErr ? "alert" : undefined}>
                {ageErr ?? t("โค้ช AI ใช้ได้เมื่ออายุ 18 ปีขึ้นไป", "The AI coach is available from age 18")}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span id="gender-label">{t("เพศ (ไม่บังคับ)", "Gender (optional)")}</span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="gender-label">
                  {(
                    [
                      { value: "male", label: t("ชาย", "Male") },
                      { value: "female", label: t("หญิง", "Female") },
                      { value: "unspecified", label: t("ไม่ระบุ", "Prefer not to say") },
                    ] as const
                  ).map((o) => (
                    <Chip key={o.value} selected={p.gender === o.value} onClick={() => setProfile({ gender: p.gender === o.value ? null : o.value })}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          <Section id="training" title={t("การฝึก", "Training")} desc={t("เปลี่ยนแล้วแผนจะคำนวณใหม่", "Your plan updates when these change")}>
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{t("เป้าหมาย", "Goal")}</span>
                <Segmented<Goal>
                  label={t("เป้าหมาย", "Goal")}
                  value={p.goal}
                  onChange={(v) => setProfile({ goal: v })}
                  size="sm"
                  options={[{ value: "lose", label: t("ลดน้ำหนัก", "Lose") }, { value: "build", label: t("เพิ่มกล้าม", "Build") }, { value: "maintain", label: t("รักษา", "Maintain") }]}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{t("วันต่อสัปดาห์", "Days per week")}</span>
                <Stepper value={p.frequency} min={1} max={7} onChange={(v) => { setProfile({ frequency: v }); set({ planOrder: {} }); }} label={t("วันต่อสัปดาห์", "Days per week")} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{t("สัปดาห์เริ่มวัน", "Week starts on")}</span>
                <Segmented<"mon" | "sun"> size="sm" label={t("สัปดาห์เริ่มวัน", "Week starts on")} value={p.weekStart} onChange={(v) => setProfile({ weekStart: v })} options={[{ value: "mon", label: t.l(DOW[0]) }, { value: "sun", label: t.l(DOW[6]) }]} />
              </div>
            </div>
          </Section>

          <Section id="equipment" title={t("อุปกรณ์ที่มี", "Equipment you have")}>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_CHOICES.map((id) => (
                <Chip key={id} selected={p.equipment.includes(id)} onClick={() => { setProfile({ equipment: flip(p.equipment, id) }); set({ planOrder: {} }); }} icon={<EquipmentIcon id={id} className="size-4" />}>
                  {t.l(EQUIPMENT_LABEL[id])}
                </Chip>
              ))}
            </div>
          </Section>

          <Section id="privacy" title={t("ความเป็นส่วนตัว", "Privacy")}>
            <div className="space-y-5">
              <div className="rounded-[var(--radius-card)] border border-line p-4">
                <p className="flex items-center gap-2 font-medium"><LockKeyhole className="size-4" aria-hidden />{t("ข้อจำกัด/อาการบาดเจ็บ · เห็นเฉพาะคุณ", "Limitations · only you can see this")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {LIMITATIONS.map((l) => (
                    <Chip key={l.id} selected={p.limitations.includes(l.id)} onClick={() => { setProfile({ limitations: flip(p.limitations, l.id) }); set({ planOrder: {} }); }}>
                      {t.l(l.label)}
                    </Chip>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between gap-3">
                <span>{t("ชื่อที่แสดงบนกระดานผู้นำ", "Leaderboard display name")}</span>
                <input value={p.displayName} maxLength={20} onChange={(e) => setProfile({ displayName: e.target.value })} className="h-11 w-44 rounded-full border border-line bg-surface-2 px-4" />
              </label>
              <div className="flex items-center justify-between gap-3">
                <span>{t("แสดงฉันบนกระดานผู้นำ", "Show me on the leaderboard")}</span>
                <Switch checked={prefs.showOnLeaderboard} onChange={(v) => set({ showOnLeaderboard: v })} label={t("แสดงฉันบนกระดานผู้นำ", "Show me on the leaderboard")} />
              </div>
            </div>
          </Section>

          <Section id="account" title={t("บัญชี", "Account")}>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => { set({ tourSeen: false }); router.push("/home"); }}>
                <PlayCircle className="size-4" aria-hidden /> {t("ดูทัวร์แนะนำอีกครั้ง", "Replay app tour")}
              </Button>
              <Button variant="secondary" onClick={exportData} disabled={!!account.busy}>
                <Download className="size-4" aria-hidden /> {account.busy === "export" ? t("กำลังส่งออก…", "Exporting…") : t("ส่งออกข้อมูลของฉัน", "Export my data")}
              </Button>
              {isSupabaseConfigured() ? (
                <form
                  action="/auth/signout"
                  method="post"
                  onSubmit={() => {
                    // shared-device privacy: drop this account's local copies before the next sign-in
                    try {
                      window.sessionStorage.removeItem("fitness-ai:coach-history");
                      window.localStorage.removeItem(STORAGE_KEY);
                    } catch {
                      /* storage unavailable */
                    }
                  }}
                >
                  <Button type="submit" variant="secondary">
                    <LogOut className="size-4" aria-hidden /> {t("ออกจากระบบ", "Sign out")}
                  </Button>
                </form>
              ) : (
                <Button variant="secondary" onClick={() => { set({ signedIn: false }); router.push("/"); }}>
                  <LogOut className="size-4" aria-hidden /> {t("ออกจากระบบ", "Sign out")}
                </Button>
              )}
              <Button variant="danger" onClick={() => { setDeletePhrase(""); setAccount({}); setConfirmDelete(true); }} disabled={!!account.busy}>
                <Trash2 className="size-4" aria-hidden /> {t("ลบบัญชี", "Delete account")}
              </Button>
            </div>
            {account.error && !confirmDelete && <p className="mt-3 text-sm text-danger" role="alert">{account.error}</p>}
            {real && (
              <p className="mt-3 text-sm text-fg-3">
                {t("ไฟล์ส่งออกมีข้อมูลทั้งหมดที่เราเก็บเกี่ยวกับคุณ (JSON) ส่วนประวัติแชทโค้ชไม่ได้เก็บบนเซิร์ฟเวอร์", "The export contains everything we store about you (JSON). Coach chat history is never stored on the server.")}
              </p>
            )}
          </Section>
        </div>
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={t("ลบบัญชีถาวร?", "Delete account permanently?")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={account.busy === "delete"}>{t("ยกเลิก", "Cancel")}</Button>
            <Button variant="danger" onClick={deleteAccount} disabled={account.busy === "delete" || (real && deletePhrase.trim() !== "DELETE")}>
              {account.busy === "delete" ? t("กำลังลบ…", "Deleting…") : real ? t("ลบบัญชีถาวร", "Delete permanently") : t("ลบ (ต้นแบบ)", "Delete (prototype)")}
            </Button>
          </>
        }
      >
        {real ? (
          <div className="space-y-4">
            <p>
              {t(
                "จะลบบัญชีและข้อมูลทั้งหมดของคุณออกจากเซิร์ฟเวอร์ทันที — โปรไฟล์ ข้อมูลร่างกาย ข้อจำกัด แผน ประวัติการฝึก เควส สตรีค และคะแนน Rep Battle กู้คืนไม่ได้",
                "This immediately deletes your account and all your data from our server — profile, body metrics, limitations, plans, workout history, quests, streak and Rep Battle scores. It cannot be undone.",
              )}
            </p>
            <p className="text-sm text-fg-2">{t("แนะนำให้กด “ส่งออกข้อมูลของฉัน” เก็บไว้ก่อน", "Tip: use “Export my data” first if you want a copy.")}</p>
            <label className="block">
              <span className="text-sm">{t("พิมพ์ DELETE เพื่อยืนยัน", "Type DELETE to confirm")}</span>
              <input
                value={deletePhrase}
                onChange={(e) => setDeletePhrase(e.target.value)}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-line bg-surface-2 px-3 font-mono tracking-wider"
              />
            </label>
            {account.error && <p className="text-sm text-danger" role="alert">{account.error}</p>}
          </div>
        ) : (
          <p>{t("ในโหมดเดโมนี้จะล้างข้อมูลจำลองในเบราว์เซอร์", "In this demo mode it clears the mock data in this browser.")}</p>
        )}
      </Dialog>
    </div>
  );
}
