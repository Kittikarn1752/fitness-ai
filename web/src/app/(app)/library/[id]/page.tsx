"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, BookOpenCheck, ChevronsDown, ChevronsUp, CirclePlay, ExternalLink, Plus, ShieldAlert } from "lucide-react";
import { EquipmentIcon } from "@/components/art";
import { BodyMap, useBodyMapLabels } from "@/components/bodymap";
import { ExerciseVisual } from "@/components/visual";
import { usePlan } from "@/components/quest";
import { Badge, Button, ButtonLink, Dialog, ProtoNote, Segmented } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { EQUIPMENT_LABEL, groupsFor, LEVEL_LABEL, MUSCLE_LABEL, repsLabel } from "@/mock/exercises";
import { useCatalog } from "@/lib/catalog";
import { usePlanStore } from "@/lib/plan-store";
import { DOW } from "@/mock/plan";
import { EXERCISE_VIDEOS, VIDEO_CHECKED } from "@/mock/exercise-videos";

export default function ExerciseDetail() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const catalog = useCatalog();
  const e = catalog.byId(id);
  const plan = usePlan();
  const planStore = usePlanStore();
  const labels = useBodyMapLabels();
  const [view, setView] = useState<"loop" | "steps">("loop");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const video = e ? EXERCISE_VIDEOS[e.id] : undefined;

  if (!e && catalog.status === "loading") {
    return <div className="card h-[60vh] animate-pulse" aria-busy="true" aria-label={t("กำลังโหลด", "Loading")} />;
  }

  if (!e) {
    return (
      <div className="card grid place-items-center p-12 text-center">
        <p className="font-display text-xl">{t("ไม่พบท่านี้", "Exercise not found")}</p>
        <ButtonLink href="/library" variant="secondary" className="mt-4">
          {t("กลับไปคลังท่า", "Back to library")}
        </ButtonLink>
      </div>
    );
  }

  const { primary: prim, secondary: sec } = groupsFor(e);
  const workoutDays = plan.filter((d) => d.kind !== "rest");

  return (
    <article className="space-y-6">
      <Link href="/library" className="inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> {t("คลังท่า", "Library")}
      </Link>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t.l(e.name)}</h1>
          <p className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="accent">{t.l(LEVEL_LABEL[e.level])}</Badge>
            {e.equipment.map((x) => (
              <Badge key={x}>
                <EquipmentIcon id={x} className="size-3.5" /> {t.l(EQUIPMENT_LABEL[x])}
              </Badge>
            ))}
          </p>
        </div>
        <Button size="lg" onClick={() => setAdding(true)}>
          <Plus className="size-5" aria-hidden /> {t("เพิ่มลงแผน", "Add to plan")}
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* Viewer */}
        <section className="space-y-4" aria-label={t("ภาพท่า", "Pose viewer")}>
          <div className="card p-3">
            {view === "loop" ? (
              <ExerciseVisual e={e} mode="loop" map className="aspect-[5/4]" />
            ) : (
              <ol className="grid grid-cols-3 gap-2">
                {([0, 1, 2] as const).map((f, i) => (
                  <li key={f} className="relative">
                    <ExerciseVisual e={e} mode={f} className="aspect-[4/5]" />
                    <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-full bg-fg text-xs font-semibold text-bg">{i + 1}</span>
                  </li>
                ))}
              </ol>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-3">
              <Segmented
                label={t("มุมมอง", "View")}
                value={view}
                onChange={setView}
                options={[
                  { value: "loop", label: t("เคลื่อนไหว", "Motion") },
                  { value: "steps", label: t("ทีละจังหวะ", "Step by step") },
                ]}
              />
              <span className="text-xs text-fg-3">
                {t("ภาพเคลื่อนไหว: Flow exercise dataset (CC0) · รอตรวจท่าทาง", "Motion: Flow exercise dataset (CC0) · pending form review")}
              </span>
            </div>
          </div>
          <div className="card grid grid-cols-[140px_1fr] items-center gap-4 p-4 sm:grid-cols-[180px_1fr]">
            <BodyMap primary={prim} secondary={sec} labels={labels} className="w-full" />
            <div className="space-y-3 text-sm">
              <div>
                <p className="flex items-center gap-2 font-medium"><span className="size-3 rounded-full bg-muscle-1" />{t("กล้ามเนื้อหลัก", "Primary")}</p>
                <p className="text-fg-2">{e.primary.map((m) => t.l(MUSCLE_LABEL[m])).join(", ")}</p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-medium"><span className="size-3 rounded-full bg-muscle-2" />{t("กล้ามเนื้อรอง", "Secondary")}</p>
                <p className="text-fg-2">{e.secondary.map((m) => t.l(MUSCLE_LABEL[m])).join(", ")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="space-y-4">
          <dl className="grid grid-cols-3 gap-3">
            {[
              [t("เซ็ต", "Sets"), String(e.sets)],
              [e.reps === null ? t("ค้าง", "Hold") : t("ครั้ง", "Reps"), repsLabel(e, t)],
              [t("พัก", "Rest"), `${e.restSec}s`],
            ].map(([k, v]) => (
              <div key={k} className="card p-4">
                <dt className="text-xs text-fg-2">{k}</dt>
                <dd className="tabular font-display mt-1 text-xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="card p-5">
            <h2 className="font-display text-lg font-semibold">{t("ทำอย่างไร", "How to do it")}</h2>
            <ol className="mt-3 space-y-3">
              {e.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-semibold">{i + 1}</span>
                  <span>{t.l(s)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-[var(--radius-btn)] bg-accent-soft px-3 py-2 text-sm">
              <span className="font-medium">{t("จำไว้: ", "Remember: ")}</span>
              {t.l(e.cue)}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                <AlertTriangle className="size-5 text-warning" aria-hidden /> {t("ข้อผิดพลาดที่พบบ่อย", "Common mistakes")}
              </h2>
              <ul className="mt-3 space-y-2 text-fg-2">
                {e.mistakes.map((m) => (
                  <li key={m.en}>• {t.l(m)}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                <ShieldAlert className="size-5 text-fg-2" aria-hidden /> {t("ความปลอดภัย", "Safety")}
              </h2>
              <p className="mt-3 text-fg-2">{t.l(e.safety)}</p>
            </div>
          </div>

          <div className="card divide-y divide-line">
            <p className="flex gap-3 p-4">
              <ChevronsDown className="mt-0.5 size-5 shrink-0 text-fg-2" aria-hidden />
              <span><span className="font-medium">{t("ง่ายขึ้น: ", "Easier: ")}</span>{t.l(e.easier)}</span>
            </p>
            <p className="flex gap-3 p-4">
              <ChevronsUp className="mt-0.5 size-5 shrink-0 text-fg-2" aria-hidden />
              <span><span className="font-medium">{t("ยากขึ้น: ", "Harder: ")}</span>{t.l(e.harder)}</span>
            </p>
          </div>

          {video && (
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="card group flex items-center gap-4 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="grid h-16 w-24 shrink-0 place-items-center rounded-[var(--radius-btn)] bg-accent/15 text-accent transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <CirclePlay className="size-8" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-medium">
                  {t("ดูวิดีโอสอนบน YouTube", "Watch the tutorial on YouTube")}
                  <ExternalLink className="size-3.5 shrink-0 text-fg-3" aria-hidden />
                  <span className="sr-only">{t("(เปิดแท็บใหม่)", "(opens in a new tab)")}</span>
                </span>
                <span className="mt-0.5 block line-clamp-2 text-sm break-words text-fg-2" title={video.title}>{video.title}</span>
                <span className="mt-0.5 block text-xs text-fg-3">
                  {video.channel} · {t(`ตรวจลิงก์เมื่อ ${VIDEO_CHECKED}`, `Link checked ${VIDEO_CHECKED}`)}
                </span>
                {video.variant && (
                  <Badge tone="warning" className="mt-1.5">
                    {t("ท่าใกล้เคียง", "Close variant")}: {t.l(video.variant)}
                  </Badge>
                )}
              </span>
            </a>
          )}
          <p className="flex items-center gap-2 text-sm text-fg-3">
            <BookOpenCheck className="size-4" aria-hidden />
            {e.source ? `${t("แหล่งอ้างอิง", "Source")}: ${e.source}` : t("แหล่งอ้างอิง: รอตรวจสอบ", "Source: pending verification")}
            <Badge tone={e.reviewStatus === "approved" ? "success" : "warning"} className="ml-1">
              {e.reviewStatus === "approved" ? t("ตรวจเนื้อหาแล้ว", "Content reviewed") : t("เนื้อหารอตรวจสอบ", "Content pending review")}
            </Badge>
          </p>
          <ProtoNote>{t("เนื้อหาท่าเป็นตัวอย่างเพื่อรีวิวดีไซน์ ต้องตรวจสอบกับแหล่งอ้างอิงที่น่าเชื่อถือก่อนใช้งานจริง", "Exercise content is sample copy for design review and must be verified against credible sources before launch.")}</ProtoNote>
        </section>
      </div>

      <Dialog open={adding} onClose={() => setAdding(false)} title={t("เพิ่มลงวันไหน?", "Add to which day?")}>
        <ul className="grid grid-cols-2 gap-2">
          {workoutDays.map((d) => (
            <li key={d.id}>
              <button
                className="w-full rounded-[var(--radius-btn)] border border-line p-3 text-left text-fg hover:bg-surface-2"
                onClick={() => {
                  if (!d.exercises.includes(e.id)) void planStore.writeDay(d.id, [...d.exercises, e.id]);
                  setAdded(t.l(DOW[d.dow]));
                  setAdding(false);
                }}
              >
                <span className="block font-medium">{t.l(DOW[d.dow])}</span>
                <span className="text-sm text-fg-2">{t.l(d.title)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
      {added && (
        <div role="status" className="rise fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-full border border-line bg-surface-1 px-5 py-3 shadow-2xl sm:bottom-8">
          <span>{t(`เพิ่มลงวัน${added}แล้ว`, `Added to ${added}`)}</span>
          <Link href="/plan" className="text-sm font-medium text-accent">{t("ดูแผน", "View plan")}</Link>
        </div>
      )}
    </article>
  );
}
