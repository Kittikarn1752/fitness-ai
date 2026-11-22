---
name: pose-tracking
description: Research and implement browser-based exercise pose feedback. Use only in the final phase after explicit owner approval.
---
> First step of this phase: complete research task **R-01** in `Docs/RESEARCH.md` (owner requirements, planned test method, preliminary findings).

# Pose Tracking Skill — Final Phase Only

## Entry gate
Do not load or execute this skill until all earlier approved product phases are stable and the owner explicitly approves camera tracking.

## Research
- Start with official MediaPipe Pose Landmarker web docs and official samples; compare alternatives only when evidence supports it.
- Verify current SDK/model versions, license, browser support, mobile Safari/Chrome behavior, hardware needs, and model download size.
- Record evidence and limitations in `Docs/RESEARCH.md`.

## Engineering
- Request camera permission only after an explicit user action and explain processing.
- Prefer in-browser/on-device inference. Do not upload or store raw camera frames/video by default.
- Provide a clear camera-off/manual mode; camera is never required to complete a workout.
- Build exercise-specific state machines and geometry checks (angles, range of motion, rep phases, confidence thresholds). A generic skeleton overlay is not sufficient.
- Do not count uncertain detections as valid reps. Show “view unclear” rather than guessing.
- Start with a small set of approved exercises and documented camera placement.
- Test lighting, occlusion, camera angle, body variation, device performance, permission denial, missing camera, and interrupted sessions.
- Avoid medical claims or claims of clinical-grade form accuracy.
- Store only derived metrics with explicit consent; provide deletion controls.

## Acceptance
- Manual fallback works fully.
- Permission and privacy flows are understandable.
- False positives/negatives and supported exercise limitations are documented.
- Tests and real-device validation are reported honestly.
