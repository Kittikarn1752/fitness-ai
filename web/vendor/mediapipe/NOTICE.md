# MediaPipe Pose Landmarker — third-party notice

- `pose_landmarker_lite.task` — Google MediaPipe Pose Landmarker (lite, float16, v1).
  Source: https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task
  SHA-256 `59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a` (re-checked against the official URL 2026-11-24).
  Licence: Apache License 2.0 (per the model card "Model Card BlazePose GHUM 3D", as stated on
  https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite). Intended use: one person, within ~4 m, head visible.
- The WASM runtime is NOT stored here: `scripts/copy-mediapipe.mjs` copies it from the pinned npm package
  `@mediapipe/tasks-vision` 1.2.3 (Apache-2.0) into `public/mediapipe/` before `dev`/`build` (git-ignored).

Everything runs in the user's browser. No camera frames are uploaded or stored (Docs/RESEARCH.md R-01).
