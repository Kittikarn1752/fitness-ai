"use client";

/**
 * Camera rep counting (R-01 stage B). Everything runs in the browser: MediaPipe Pose Landmarker (lite,
 * self-hosted in /mediapipe) + our rules in lib/pose/rep-rules.ts. No frame is uploaded or stored.
 * The camera starts only after an explicit tap, and tap-counting always remains available.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Camera, CameraOff, EyeOff, Maximize2, ShieldCheck } from "lucide-react";
import { cx } from "./ui";
import { useT } from "@/lib/i18n";
import { createCounter, features, type Kind, type Lm } from "@/lib/pose/rep-rules";

export type CamStatus = "idle" | "loading" | "ready" | "denied" | "nocamera" | "error";

type Landmarker = {
  detectForVideo: (v: HTMLVideoElement, ts: number) => { landmarks: Lm[][]; worldLandmarks: Lm[][] };
  close: () => void;
};

const FRAME_MS = 33; // up to ~30 fps: quick reps need finer timing (slow phones just process fewer frames)
const UNCLEAR_AFTER = 8; // consecutive unclear frames before we tell the user

/** Camera + pose model + counting loop. `counting` switches rep counting on (fresh counter each time). */
export function useCameraCounter(kind: Kind | null, counting: boolean, onReps: (n: number) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<CamStatus>("idle");
  const [unclear, setUnclear] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  const model = useRef<Landmarker | null>(null);
  const cancelFrame = useRef<() => void>(() => undefined);
  const counter = useRef<ReturnType<typeof createCounter> | null>(null);
  const onRepsRef = useRef(onReps);
  useEffect(() => {
    onRepsRef.current = onReps;
  }, [onReps]);

  // Every start gets a session number and every stream we ever get is tracked, so "stop" releases ALL of
  // them — including a stream that arrives after the user already pressed Exit (camera light stayed on,
  // owner report 2026-11-25).
  const session = useRef(0);
  const allStreams = useRef(new Set<MediaStream>());
  const release = (s: MediaStream | null | undefined) => s?.getTracks().forEach((t) => t.stop());

  const stop = useCallback(() => {
    session.current++; // any start() still awaiting is now stale
    cancelFrame.current();
    allStreams.current.forEach(release);
    allStreams.current.clear();
    release(stream.current);
    stream.current = null;
    const v = videoRef.current;
    if (v) {
      release(v.srcObject as MediaStream | null);
      v.srcObject = null;
    }
    model.current?.close();
    model.current = null;
    setStatus("idle");
    setUnclear(false);
  }, []);

  // fresh counter whenever counting starts; none while not counting
  useEffect(() => {
    counter.current = counting && kind ? createCounter(kind) : null;
  }, [counting, kind]);

  useEffect(() => stop, [stop]); // release the camera when leaving the page
  // privacy: release the camera when the tab/app goes to the background (or the page is left)
  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && stream.current && stop();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stop);
    };
  }, [stop]);

  const start = useCallback(async () => {
    if (!kind) return;
    if (!navigator.mediaDevices?.getUserMedia) return setStatus("nocamera");
    stop(); // never run two cameras: release anything still open
    const my = ++session.current;
    const stale = () => my !== session.current;
    setStatus("loading");
    let got: MediaStream;
    try {
      got = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
    } catch (e) {
      if (stale()) return;
      const name = (e as DOMException)?.name;
      return setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : name === "NotFoundError" || name === "OverconstrainedError" ? "nocamera" : "error");
    }
    allStreams.current.add(got);
    if (stale()) {
      // the user pressed Exit while the camera was starting → turn it off right away
      release(got);
      allStreams.current.delete(got);
      return;
    }
    stream.current = got;
    try {
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      const make = (delegate: "GPU" | "CPU") =>
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: "/mediapipe/pose_landmarker_lite.task", delegate },
          runningMode: "VIDEO",
          numPoses: 1,
        });
      const lm = (await make("GPU").catch(() => make("CPU"))) as unknown as Landmarker;
      if (stale()) {
        lm.close();
        return;
      }
      model.current = lm;
    } catch {
      if (stale()) return;
      stop();
      return setStatus("error");
    }
    const v = videoRef.current;
    if (!v || !stream.current) return stop();
    v.srcObject = stream.current;
    await v.play().catch(() => undefined);
    if (stale()) return;
    setStatus("ready");

    let last = 0;
    let unclearRun = 0;
    let shown = 0;
    // Process only NEW camera frames. Re-reading a stale frame with a fresh timestamp makes the next
    // real frame look like an impossible jump (dropped reps on throttled/slow devices — found 2026-11-25).
    const rvfc = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
    const schedule = () => {
      if (rvfc) {
        // time the frame was CAPTURED (camera) or its media time — not when the callback ran,
        // which can bunch up on a busy/throttled page and fake impossible joint speeds
        const id = v.requestVideoFrameCallback((now, meta) => loop(meta.captureTime ?? (meta.mediaTime ? meta.mediaTime * 1000 : now)));
        cancelFrame.current = () => v.cancelVideoFrameCallback(id);
      } else {
        const id = requestAnimationFrame(loop);
        cancelFrame.current = () => cancelAnimationFrame(id);
      }
    };
    let lastVideoTime = -1;
    let lastTs = 0;
    const loop = (frameMs: number) => {
      schedule();
      const now = Math.max(frameMs, lastTs + 1); // MediaPipe VIDEO mode needs increasing timestamps
      if (now - last < FRAME_MS || !model.current || v.readyState < 2) return;
      if (!rvfc) {
        if (v.currentTime === lastVideoTime) return; // fallback: skip if the frame hasn't changed
        lastVideoTime = v.currentTime;
      }
      last = now;
      lastTs = now;
      let r: ReturnType<Landmarker["detectForVideo"]>;
      try {
        r = model.current.detectForVideo(v, now);
      } catch {
        return;
      }
      const img = r.landmarks?.[0];
      const world = r.worldLandmarks?.[0];
      const f = img && world ? features(now / 1000, world, img, v.videoWidth / v.videoHeight) : null;
      draw(canvasRef.current, v, img);
      const c = counter.current;
      const st = c ? c.step(f) : null;
      const clearNow = st ? !st.unclear : !!f; // before counting: "clear" = a person is detected
      unclearRun = clearNow ? 0 : unclearRun + 1;
      setUnclear(unclearRun >= UNCLEAR_AFTER);
      if (!c) shown = 0;
      else if (st && st.reps !== shown) {
        shown = st.reps;
        onRepsRef.current(shown);
      }
    };
    schedule();
  }, [kind, stop]);

  return { videoRef, canvasRef, status, unclear, start, stop };
}

/** Mirrored key-joint overlay so people can see what the camera sees. */
function draw(c: HTMLCanvasElement | null, v: HTMLVideoElement, lm?: Lm[]) {
  if (!c) return;
  const w = (c.width = v.videoWidth || 640);
  const h = (c.height = v.videoHeight || 480);
  const g = c.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, w, h);
  if (!lm) return;
  const P = (i: number) => [lm[i].x * w, lm[i].y * h] as const;
  const bones = [[11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  g.lineWidth = 4;
  g.lineCap = "round";
  for (const [a, b] of bones) {
    const ok = (lm[a].visibility ?? 0) > 0.5 && (lm[b].visibility ?? 0) > 0.5;
    g.strokeStyle = ok ? "rgba(255,138,61,0.9)" : "rgba(255,255,255,0.25)";
    g.beginPath();
    g.moveTo(...P(a));
    g.lineTo(...P(b));
    g.stroke();
  }
}

const TIPS: Record<Kind, [string, string]> = {
  squat: ["วางกล้องสูงระดับเอว ห่าง 2–3 เมตร ให้เห็นตั้งแต่หัวถึงเท้า (ด้านข้างหรือด้านหน้า)", "Camera at waist height, 2–3 m away, head to feet in view (side or front)."],
  pushup: ["วางกล้องที่พื้นด้านข้างลำตัว ห่างราว 2 เมตร ให้เห็นทั้งตัวจากด้านข้าง", "Camera on the floor beside you, about 2 m away, whole body in side view."],
  curl: ["วางกล้องระดับอก หันหน้าเข้ากล้อง ให้เห็นแขนทั้งสองข้างและสะโพก", "Camera at chest height, facing you, both arms and hips in view."],
};

/** Privacy note + explicit "turn on camera" + live preview with status. */
type PanelProps = {
  kind: Kind;
  status: CamStatus;
  unclear: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onStart: () => void;
  onStop: () => void;
  /** full-screen camera view (same <video> element, so the camera never restarts) */
  immersive?: boolean;
  /** overlay drawn on top of the full-screen camera (count, timer, buttons) */
  children?: ReactNode;
  /** tap on the small corner preview → back to full screen */
  onExpand?: () => void;
};

export function CameraPanel({ kind, status, unclear, videoRef, canvasRef, onStart, onStop, immersive = false, children, onExpand }: PanelProps) {
  const t = useT();
  const on = status === "ready" || status === "loading";
  // The camera box is portalled to <body>: inside the app layout an animated/transformed ancestor traps
  // `position: fixed` and page cards painted over the video (owner screenshot, 2026-11-25).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  return (
    <div className="space-y-3">
      {!on && (
        <div className="rounded-[var(--radius-card)] border border-line bg-surface-2 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <ShieldCheck className="size-4 text-success" aria-hidden /> {t("ประมวลผลในเครื่องของคุณเท่านั้น", "Processed on your device only")}
          </p>
          <p className="mt-1 text-fg-2">
            {t(
              "ภาพจากกล้องไม่ถูกส่งออกไปไหนและไม่ถูกบันทึก แอปเก็บแค่จำนวนครั้ง ต้องมีคนเดียวในภาพ (เวอร์ชันทดลอง อาจนับพลาดได้)",
              "Camera images never leave your device and are never saved — only the rep count is kept. One person in view. (Beta: it can miscount.)",
            )}
          </p>
          <p className="mt-2 text-fg-2">{t(...TIPS[kind])}</p>
        </div>
      )}
      {status === "denied" && <Note text={t("ไม่ได้รับอนุญาตให้ใช้กล้อง — เปิดสิทธิ์กล้องในเบราว์เซอร์ หรือแตะนับเองแทน", "Camera permission was blocked — allow it in your browser settings, or tap to count instead.")} />}
      {status === "nocamera" && <Note text={t("ไม่พบกล้องบนอุปกรณ์นี้ ใช้การแตะนับแทนได้", "No camera found on this device — tap to count instead.")} />}
      {status === "error" && <Note text={t("เปิดกล้องหรือโหลดตัวจับท่าไม่สำเร็จ ลองใหม่ หรือแตะนับเองแทน", "Couldn't start the camera or pose model. Try again, or tap to count.")} />}

      {mounted &&
        createPortal(
          <div
            className={cx(
              "fixed z-[70] overflow-hidden bg-black",
              immersive
                ? "left-0 top-0 h-dvh w-screen"
                : "bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 w-40 rounded-2xl shadow-2xl ring-1 ring-white/15 sm:bottom-6 sm:right-6 sm:w-60",
              !on && "hidden",
            )}
            role={immersive ? "dialog" : undefined}
            aria-modal={immersive || undefined}
            aria-label={immersive ? t("โหมดกล้อง", "Camera mode") : undefined}
          >
            {/* object-contain: show the WHOLE camera frame (what the model sees) — no cropping of the body */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={cx("block w-full -scale-x-100 object-contain", immersive ? "h-full" : "aspect-[4/3]")}
              aria-label={t("ภาพจากกล้อง", "Camera preview")}
            />
            <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-contain" aria-hidden />
            {immersive && status === "ready" && children}
            {!immersive && status === "ready" && onExpand && (
              <button type="button" onClick={onExpand} aria-label={t("ขยายกล้องเต็มจอ", "Open full-screen camera")} className="absolute inset-0 grid place-items-end p-2">
                <span className="grid size-8 place-items-center rounded-full bg-black/60 text-white">
                  <Maximize2 className="size-4" aria-hidden />
                </span>
              </button>
            )}
            {status === "loading" && <p className="absolute inset-0 grid place-items-center text-sm text-white">{t("กำลังเปิดกล้อง…", "Starting camera…")}</p>}
            {immersive && status === "loading" && (
              <button
                type="button"
                onClick={onStop}
                className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] h-11 rounded-full bg-white/15 px-4 text-sm font-medium text-white hover:bg-white/25"
              >
                {t("ยกเลิก", "Cancel")}
              </button>
            )}
            {status === "ready" && unclear && (
              <p
                role="status"
                className={cx(
                  "pointer-events-none absolute inset-x-3 flex items-center justify-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-white",
                  immersive ? "top-1/2 -translate-y-1/2 text-sm" : "bottom-2 text-[11px]",
                )}
              >
                <EyeOff className="size-4 shrink-0" aria-hidden /> {immersive ? t("มองไม่ชัด — ถอยให้เห็นทั้งตัว", "View unclear — step back so your whole body is in view") : t("มองไม่ชัด", "Unclear")}
              </p>
            )}
          </div>,
          document.body,
        )}

      {on ? (
        <button type="button" onClick={onStop} className="inline-flex items-center gap-2 text-sm text-fg-2 hover:text-fg">
          <CameraOff className="size-4" aria-hidden /> {t("ปิดกล้อง", "Turn camera off")}
        </button>
      ) : (
        <button type="button" onClick={onStart} className="btn-primary inline-flex h-11 items-center gap-2 rounded-full px-5 font-semibold">
          <Camera className="size-5" aria-hidden /> {t("เปิดกล้อง", "Turn on camera")}
        </button>
      )}
    </div>
  );
}

function Note({ text }: { text: string }) {
  return <p role="alert" className="rounded-[var(--radius-card)] border border-line px-4 py-3 text-sm text-fg-2">{text}</p>;
}
