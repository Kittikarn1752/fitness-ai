// Copies the MediaPipe WASM runtime (pinned npm package) and the vendored lite model into
// public/mediapipe/ so the app self-hosts everything (no third-party CDN at runtime).
// Runs automatically before `npm run dev` and `npm run build`.
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const web = join(import.meta.dirname, "..");
const out = join(web, "public", "mediapipe");
mkdirSync(join(out, "wasm"), { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  copyFileSync(join(web, "node_modules", "@mediapipe", "tasks-vision", "wasm", f), join(out, "wasm", f));
}
copyFileSync(join(web, "vendor", "mediapipe", "pose_landmarker_lite.task"), join(out, "pose_landmarker_lite.task"));
console.log("mediapipe assets → public/mediapipe");
