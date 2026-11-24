// R-01 bench. Drive from the console / automation:
//   await bench.run({ clip: "squat-goblet", model: "lite", delegate: "GPU", fps: 15 })
//   await bench.sheet({ clip: "squat-goblet", from: 0, to: 23, step: 0.5, cols: 12 })   // contact sheet for hand counting
import { FilesetResolver, PoseLandmarker } from "/mp/vision_bundle.mjs";
import { createCounter, createHoldTimer, features } from "/rules.js";

const W = "https://upload.wikimedia.org/wikipedia/commons/";
export const CLIPS = {
  "pushup-interval": { url: W + "9/98/Interval_Push-ups.webm", kind: "pushup", license: "CC BY-SA 4.0 · Taco Fleur" },
  "pushup-eightcount": { url: W + "b/b4/Conditioning_Drill-_Eight_Count_T_Push-Up.webm", kind: "pushup", license: "Public domain · US Army" },
  "squat-goblet": { url: W + "c/c3/Kettlebell_Goblet_Squat.webm", kind: "squat", license: "CC BY-SA 4.0 · Taco Fleur" },
  "squat-half": { url: W + "a/ae/Muscle_Strengthening_at_Home_-_Half_squat.webm", kind: "squat", license: "Public domain · CDC" },
  "curl-cdc": { url: W + "4/44/Muscle_Strengthening_at_Home_-_Bicep_Curls.webm", kind: "curl", license: "Public domain · CDC" },
};

const video = document.getElementById("v");
const log = (m) => (document.getElementById("log").textContent = m);
let vision;

// A fresh landmarker per run: VIDEO mode keeps tracking state and needs increasing timestamps,
// so runs must not share one (each clip starts untracked, like a new camera session).
async function landmarker(model, delegate) {
  vision ??= await FilesetResolver.forVisionTasks("/mp/wasm");
  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: `/models/pose_landmarker_${model}.task`, delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}

async function load(clip) {
  if (video.dataset.clip === clip) return;
  video.src = CLIPS[clip].url;
  video.dataset.clip = clip;
  await new Promise((ok, no) => {
    video.onloadeddata = ok;
    video.onerror = () => no(new Error("video load failed: " + clip));
  });
}
const seek = (t) => new Promise((ok) => {
  video.onseeked = ok;
  video.currentTime = t;
});
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

export async function run({ clip, model = "lite", delegate = "GPU", fps = 15, from = 0, to = Infinity, withTrace = false }) {
  const trace = withTrace ? [] : null;
  const { kind } = CLIPS[clip];
  const lm = await landmarker(model, delegate);
  await load(clip);
  const end = Math.min(to, video.duration);
  const aspect = video.videoWidth / video.videoHeight;
  const counter = createCounter(kind);
  const hold = createHoldTimer();
  const ms = [];
  const repTimes = [];
  let detected = 0, frames = 0, last = 0, ts = Math.round(performance.now());
  for (let t = from; t <= end; t += 1 / fps) {
    await seek(t);
    ts += Math.round(1000 / fps); // strictly increasing timestamps for VIDEO mode
    const t0 = performance.now();
    const r = lm.detectForVideo(video, ts);
    ms.push(performance.now() - t0);
    frames++;
    const ok = r.landmarks?.length && r.worldLandmarks?.length;
    if (ok) detected++;
    const f = ok ? features(t, r.worldLandmarks[0], r.landmarks[0], aspect) : null;
    const s = counter.step(f);
    // diagnostics every ~0.5 s: [t, left knee, right knee, left elbow, right elbow, tilt, left vis, right vis]
    if (trace && frames % Math.round(fps / 2) === 1) {
      const r1 = (x) => (Number.isFinite(x) ? Math.round(x) : null);
      trace.push(f ? [+t.toFixed(1), r1(f.left.knee), r1(f.right.knee), r1(f.left.elbow), r1(f.right.elbow), r1(f.tilt), +f.left.vis.toFixed(2), +f.right.vis.toFixed(2)] : [+t.toFixed(1), "none"]);
    }
    hold.step(f);
    if (s.reps > last) { repTimes.push(+t.toFixed(2)); last = s.reps; }
    if (frames % 30 === 0) log(`${clip} ${model}/${delegate} t=${t.toFixed(1)}s reps=${s.reps}`);
  }
  lm.close();
  const st = counter.stats();
  const out = {
    clip, kind, model, delegate, fps, seconds: +(end - from).toFixed(1), frames,
    detectedPct: +((100 * detected) / frames).toFixed(1),
    unclearPct: +((100 * st.unclearFrames) / frames).toFixed(1),
    msP50: +pct(ms.slice(5), 0.5).toFixed(1), msP95: +pct(ms.slice(5), 0.95).toFixed(1),
    reps: last, repTimes,
    video: `${video.videoWidth}x${video.videoHeight}`,
    ...(trace ? { trace } : {}),
  };
  log(JSON.stringify(out));
  return out;
}

/** Contact sheet of frames (for hand-counting ground truth). */
export async function sheet({ clip, from = 0, to = Infinity, step = 0.5, cols = 12, w = 96, crop = [0, 0, 1, 1] }) {
  await load(clip);
  const end = Math.min(to, video.duration);
  const n = Math.floor((end - from) / step) + 1;
  // crop = [x, y, width, height] as fractions of the frame (zoom on the person)
  const [cx, cy, cw, ch] = crop.map((v, i) => v * (i % 2 ? video.videoHeight : video.videoWidth));
  const h = Math.round((w * ch) / cw);
  const c = document.getElementById("sheet");
  c.width = cols * w;
  c.height = Math.ceil(n / cols) * (h + 12);
  const g = c.getContext("2d");
  g.fillStyle = "#111"; g.fillRect(0, 0, c.width, c.height);
  g.font = "10px system-ui"; g.fillStyle = "#ff0";
  for (let i = 0; i < n; i++) {
    const t = from + i * step;
    await seek(t);
    const x = (i % cols) * w, y = Math.floor(i / cols) * (h + 12);
    g.drawImage(video, cx, cy, cw, ch, x, y + 12, w, h);
    g.fillText(t.toFixed(1), x + 2, y + 10);
  }
  return { n, duration: video.duration };
}

/** Run a list of jobs in the background (tool calls time out after ~45 s); poll bench.job. */
export function start(jobs) {
  const job = { done: false, results: [], error: null };
  window.bench.job = job;
  (async () => {
    try {
      for (const j of jobs) job.results.push(await run(j));
    } catch (e) {
      job.error = String(e);
    }
    job.done = true;
  })();
  return "started " + jobs.length;
}

window.bench = { run, sheet, start, CLIPS, job: null };
