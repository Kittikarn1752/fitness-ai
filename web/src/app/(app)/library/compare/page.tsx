"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { PoseThumb } from "@/components/pose";
import { Badge, cx, ProtoNote, Segmented } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { byId } from "@/mock/exercises";
import { FLOW_FRAME_MS, FLOW_SAMPLES, FLOW_SEQUENCE, flowFrame } from "@/mock/flow-sample";

type Look = "tinted" | "original";

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setR(m.matches);
    const on = () => setR(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return r;
}

/** Plays the dataset's 3-frame loop [0,1,2,1]. Frames are stacked so swaps never flicker. */
function FlowAnim({ id, look, label, playing }: { id: string; look: Look; label: string; playing: boolean }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!playing || reduced) return;
    const h = setInterval(() => setStep((s) => (s + 1) % FLOW_SEQUENCE.length), FLOW_FRAME_MS);
    return () => clearInterval(h);
  }, [playing, reduced]);
  const frame = reduced || !playing ? 1 : FLOW_SEQUENCE[step];

  return (
    <div
      role="img"
      aria-label={label}
      className={cx("relative aspect-[5/4] overflow-hidden rounded-[var(--radius-card)]", look === "original" ? "bg-[#14161b]" : "bg-surface-2")}
    >
      {[0, 1, 2].map((i) =>
        look === "original" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={flowFrame(id, i)} alt="" className="absolute inset-0 m-auto h-[88%] w-[88%] object-contain" style={{ opacity: frame === i ? 1 : 0 }} />
        ) : (
          <span
            key={i}
            aria-hidden
            className="absolute inset-0 m-auto h-[88%] w-[88%]"
            style={{
              opacity: frame === i ? 1 : 0,
              background: "var(--fg-2)",
              WebkitMaskImage: `url(${flowFrame(id, i)})`,
              maskImage: `url(${flowFrame(id, i)})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
            }}
          />
        ),
      )}
    </div>
  );
}

export default function ComparePage() {
  const t = useT();
  const [look, setLook] = useState<Look>("tinted");
  const [playing, setPlaying] = useState(true);

  const rows: [string, string, string, boolean | "partial"][] = [
    ["ไฮไลต์กล้ามเนื้อหลัก/รอง", "Primary/secondary muscle highlight", "", false],
    ["ท่าเริ่ม–ท่าจบชัดเจน", "Clear start/end positions", "", "partial"],
    ["ความลื่นของการเคลื่อนไหว", "Motion smoothness", "", true],
    ["รูปร่างคนสมจริง", "Realistic human shape", "", true],
    ["เปลี่ยนสีตามธีมได้", "Recolours with theme", "", true],
    ["ผ่านการตรวจท่าทางโดยผู้เชี่ยวชาญ", "Reviewed by an expert", "", false],
    ["จำนวนท่า", "Number of exercises", "", true],
  ];
  const ours: (boolean | "partial")[] = [true, true, "partial", false, true, false, false];

  const mark = (v: boolean | "partial") =>
    v === true ? <Check className="mx-auto size-5 text-success" aria-label="yes" /> : v === "partial" ? <span className="text-warning">{t("บางส่วน", "partly")}</span> : <X className="mx-auto size-5 text-fg-3" aria-label="no" />;

  return (
    <div className="space-y-6">
      <Link href="/library" className="inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> {t("คลังท่า", "Library")}
      </Link>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("เทียบภาพท่า", "Compare exercise art")}</h1>
            <Badge tone="warning">{t("ทดลอง", "Evaluation")}</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-fg-2">
            {t("ซ้าย: ภาพ SVG ที่เราวาดเอง · ขวา: ภาพเคลื่อนไหวจาก flow-exercise-dataset (12 ท่าตัวอย่าง)", "Left: our original SVG figures · Right: animations from flow-exercise-dataset (12 samples)")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Segmented<Look>
            label={t("รูปแบบภาพ Flow", "Flow art look")}
            value={look}
            onChange={setLook}
            options={[
              { value: "tinted", label: t("ย้อมสีตามธีม", "Theme-tinted") },
              { value: "original", label: t("ต้นฉบับ", "Original") },
            ]}
          />
          <Segmented<"play" | "pause">
            label={t("เล่นภาพเคลื่อนไหว", "Animation")}
            value={playing ? "play" : "pause"}
            onChange={(v) => setPlaying(v === "play")}
            options={[
              { value: "play", label: t("เล่น", "Play") },
              { value: "pause", label: t("หยุด", "Pause") },
            ]}
          />
        </div>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {FLOW_SAMPLES.map((s) => {
          const e = byId(s.ours)!;
          return (
            <li key={s.ours} className="card p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <p className="font-display text-lg font-semibold leading-tight">{t.l(e.name)}</p>
                {s.match === "closest" && <Badge tone="warning">{t("ท่าใกล้เคียง", "Closest match")}</Badge>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <figure>
                  <PoseThumb start={e.start} end={e.end} primary={e.primary} secondary={e.secondary} prop={e.prop} loop={playing} className="aspect-[5/4]" title={t.l(e.name)} />
                  <figcaption className="mt-2 text-xs text-fg-2">{t("ของเรา", "Ours")}</figcaption>
                </figure>
                <figure>
                  <FlowAnim id={s.flowId} look={look} playing={playing} label={s.flowName} />
                  <figcaption className="mt-2 text-xs text-fg-2">
                    Flow #{s.flowId} · {s.flowName}
                  </figcaption>
                </figure>
              </div>
            </li>
          );
        })}
      </ul>

      <section className="card overflow-x-auto p-5" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="font-display text-lg font-semibold">{t("สรุปเปรียบเทียบ", "Summary")}</h2>
        <table className="mt-4 w-full min-w-[480px] text-sm">
          <thead>
            <tr className="text-fg-2">
              <th className="py-2 text-left font-medium">{t("หัวข้อ", "Criterion")}</th>
              <th className="py-2 font-medium">{t("ของเรา", "Ours")}</th>
              <th className="py-2 font-medium">Flow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(([th, en, , flow], i) => (
              <tr key={en}>
                <td className="py-2.5">{t(th, en)}</td>
                <td className="py-2.5 text-center">{i === 6 ? <span className="tabular">13</span> : mark(ours[i])}</td>
                <td className="py-2.5 text-center">{i === 6 ? <span className="tabular">1,257</span> : mark(flow)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ProtoNote>
        {t(
          "ภาพ Flow: CC0-1.0 สร้างด้วย AI และยังไม่ผ่านการตรวจท่าทางโดยผู้เชี่ยวชาญ · ข้อมูล: MIT (ต้นทาง hasaneyldrm/exercises-dataset) · ใช้เพื่อประเมินเท่านั้น ยังไม่ได้นำเข้าแอป",
          "Flow artwork: CC0-1.0, AI-generated and not professionally form-reviewed · Data: MIT (upstream hasaneyldrm/exercises-dataset) · Evaluation only — not imported into the app.",
        )}
      </ProtoNote>
    </div>
  );
}
