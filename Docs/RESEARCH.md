# Research Log — Fitness AI

> Rules (from `CLAUDE.md`): separate **verified facts**, **assumptions** and **recommendations**. Record source URL, checked date, license, intended use, limitations and decision. Nothing here is an approved dependency until it is logged in `Docs/DECISIONS.md`.

---

## R-01 · Exercise-detection models for camera tracking (FINAL PHASE — started 2026-11-24)

**Status:** owner approved the camera phase on 2026-11-24 and stage A (bench) on 2026-11-24. **Stage A done — results in “Bench results (stage A)” below.** Stage B approved and built 2026-11-24: camera counting (beta) in Rep Battle — `web/src/components/camera-counter.tsx`, lite model vendored in `web/vendor/mediapipe/` (SHA-256 checked), WASM copied from the pinned npm package at dev/build. Real-device validation still pending.

### Task definition (owner's requirements)
1. Find **more than 3** relevant GitHub repositories.
2. Find AI models **trained specifically to recognise exercises**, not only skeleton/keypoint detectors.
3. Compare **accuracy, speed, web compatibility and license**.
4. Test the models on **Push-up, Squat, Plank and Bicep Curl**.
5. Select the most suitable model, with reasons and test results.
6. Record every repository selected for use in this file (`Docs/RESEARCH.md`).

### Planned test method (proposal — refine when the phase starts)
- **Bench:** a local browser page (Vite) running each web-capable model on the same video frames. Metrics: person-detected rate, key-joint visibility, ms/frame (CPU and GPU delegates), rep-count error against hand-counted ground truth, plank hold-detection rate, and per-frame classification accuracy for trained classifiers.
- **Test media:** openly licensed clips (public domain or CC) and/or the owner's own consented recordings. Media stays out of git (`research/pose-bench/media/` is ignored).
- **Exercises:** push-up (side view), squat (side/front), plank (side, timed hold), dumbbell bicep curl (front/side).
- **Reporting:** exact model versions, devices and browsers, raw numbers, and failures. Never report a test that was not run.

### Preliminary findings — verified from source pages on 2026-11-22 (not tested)
| # | Repository / model | Type | Covers (PU / SQ / PL / BC) | Web? | License | Notes |
|---|---|---|---|---|---|---|
| 1 | [google-ai-edge MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) | Generic pose (33 landmarks + world coords); lite/full/heavy | via rules | **Yes** (`@mediapipe/tasks-vision` 1.2.3, Apache-2.0) | Package Apache-2.0; model-card license not stated on the page | Strongest web candidate for the landmark layer. |
| 2 | [tensorflow/tfjs-models pose-detection](https://github.com/tensorflow/tfjs-models/tree/master/pose-detection) | Generic pose: MoveNet, BlazePose, PoseNet | via rules | **Yes** (npm 2.1.3, Apache-2.0) | npm Apache-2.0 | Last npm publish 2023-10; maintenance risk. |
| 3 | [prithivMLmods/Gym-Workout-Classifier-SigLIP2](https://huggingface.co/prithivMLmods/Gym-Workout-Classifier-SigLIP2) | **Trained** image classifier, 22 classes | ✓ / ✓ / ✓ / ✓ (barbell biceps curl, hammer curl) | Not directly (no ONNX; 372 MB safetensors) | Apache-2.0 | Reports accuracy 0.9638 on 9,687 samples (split unnamed). Classifies frames; it does not count reps. |
| 4 | [RiccardoRiccio/Fitness-AI-Trainer…](https://github.com/RiccardoRiccio/Fitness-AI-Trainer-With-Automatic-Exercise-Recognition-and-Counting) ([paper](https://arxiv.org/abs/2411.11548)) | **Trained** BiLSTM on MediaPipe features (30-frame windows) | ✓ / ✓ / ✗ / ✓ (+ shoulder press) | No (Streamlit, Keras .h5) | **No license**, so it cannot be reused | Claims >99% test accuracy. Training data licenses not stated. Good reference design only. |
| 5 | [quic/sense](https://github.com/quic/sense) | **Trained** video action recognition (80 fitness exercises; rep demo for squats, jumping jacks) | partial | No (PyTorch) | Code MIT; **weights evaluation-only** | Archived 2025-01-07. Not usable commercially. |
| 6 | [ultralytics/ultralytics AI Gym](https://docs.ultralytics.com/guides/workouts-monitoring/) | YOLO pose + angle-based rep counting | ✓ / ✓ / ✗ / ? | No (Python) | **AGPL-3.0** (commercial use needs an Enterprise License) | Avoid unless the license is resolved. |
| 7 | [leonardo-carnevalli/pose-rep-counter](https://github.com/leonardo-carnevalli/pose-rep-counter) | Rules + state machine on MediaPipe (client-side Next.js) | ✓ / ✓ / ✗ / ✓ | **Yes** | MIT | Closest architecture to ours. Tested only on synthetic fixtures. 0 stars, 7 commits. |
| 8 | [yakupzengin/fitness-trainer-pose-estimation](https://github.com/yakupzengin/fitness-trainer-pose-estimation) | Rules (YAML-defined, 18 exercises) on MediaPipe | ✓ / ✓ / ✓ (duration) / ✓ | No (Flask backend) | MIT | Useful exercise-definition format. 114 stars. |
| 9 | [MHanzala74/FormFit-AI](https://github.com/MHanzala74/FormFit-AI) | Rules on MediaPipe or YOLOv8-Pose | ✓ / ✓ / ✓ (timed) / ✓ | No (Streamlit) | MIT (YOLO backend AGPL) | Form-feedback rules reference. |
| 10 | [studiousdoston/SpotMe](https://github.com/studiousdoston/SpotMe) | Peak-based counting + experimental 1D-CNN form classifier | ✓ / ✓ / ✗ / ✓ | No | MIT | Author's small tests: squat 12/12 exact, push-up 90% agreement. Form CNN 58–62%. |
| 11 | [materight/RepNet-pytorch](https://github.com/materight/RepNet-pytorch) | **Trained** class-agnostic repetition counter (RepNet port) | counts any rep | No | No license shown | Interesting for counting. License blocks reuse. |
| 12 | [open-mmlab/mmpose](https://github.com/open-mmlab/mmpose) / [Tau-J/rtmlib](https://github.com/Tau-J/rtmlib) | Generic pose (RTMPose, ONNX) | via rules | Possible via ONNX Runtime Web (unverified) | Apache-2.0 (some weights may be non-commercial, unverified) | Higher-accuracy alternative. Web path untested. |
| 13 | [siddhantuniyal/exercise-detection](https://huggingface.co/siddhantuniyal/exercise-detection) | Trained ViT image classifier (4 classes) | ✓ / ✓ / ✗ / ✓ | No | Not stated | Self-reported accuracy 0.662. Pickle weights. Reject. |
| 14 | [Google ML Kit pose classification guide](https://developers.google.com/ml-kit/vision/pose-detection/classifying-poses) | k-NN on landmarks + rep counting method | method | Method is portable | Docs | Official recipe for push-ups/squats. Needs a few hundred samples per class. |

**Other relevant references:** the [exercise-recognition GitHub topic](https://github.com/topics/exercise-recognition) and the paper "Muscle Vision" ([arXiv 2203.12111](https://arxiv.org/pdf/2203.12111)).

### Re-verified 2026-11-24 (facts, not tests)
- `@mediapipe/tasks-vision` latest stable **1.2.3**, Apache-2.0, unpacked 31.4 MB (npm). Only `1.3.0-rc.*` builds are newer (pre-release, not used). Repo `google-ai-edge/mediapipe`: Apache-2.0, not archived, last push 2026-11-24.
- Docs (developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker, read 2026-11-24): 33 landmarks in image coordinates plus 3D world coordinates (metres, hip-midpoint origin), with `visibility`/`presence` 0–1. Web: `runningMode: "VIDEO"` + `detectForVideo(video, timestampMs)`, `delegate: "GPU"` option. Docs load WASM from jsDelivr `@latest`, so we must **self-host a pinned copy** (no unpinned CDN). Model `.task` files are served by the app.
- Model license: the HF Lite card (litert-community/MediaPipe-PoseLandmarker-Lite) states Apache-2.0, citing Google's "Model Card BlazePose GHUM 3D" PDF (not opened directly). Full/heavy cards not checked yet. Stated intended-use limits: single person, within ~4 m, head visible.
- Browser/device support: **not stated** in the docs (no Safari/iOS statement) → must be measured on real devices.
- Local: lite 5.8 MB, full 9.4 MB, heavy 30.7 MB `.task` files in `research/pose-bench/models/mediapipe/` (git-ignored).
- Test-clip metadata (Wikimedia Commons API, 2026-11-24, not downloaded): Interval Push-ups 7.5 MB/51 s CC BY-SA 4.0; Eight Count T Push-Up 7.2 MB/73 s PD; Kettlebell Goblet Squat 3.2 MB/23 s CC BY-SA 4.0; Half squat 6.4 MB/79 s PD (CDC); Bicep Curls 5.4 MB/65 s PD (CDC); Navy plank challenge 21 MB/43 s PD but a **group** clip (unsuitable: single-person model).

### Bench results (stage A, run 2026-11-24)
**Setup (facts):** `research/pose-bench/web` (localhost) · `@mediapipe/tasks-vision` 1.2.3 self-hosted · `pose_landmarker_lite/full.task` · VIDEO mode, `numPoses: 1`, a fresh landmarker per run · frames sampled at 15 fps by seeking · rules = `web/src/lib/pose/rep-rules.ts` (world-landmark joint angles, visibility ≥ 0.5, posture gates, hysteresis, 2-frame confirm, ≥ 0.4 s per rep, start only after a “ready/extended” position, > 600°/s jumps = unclear and drop the half rep, two-arm curls merged within 0.6 s). Clips streamed from Wikimedia Commons in the browser (Wikimedia returned HTTP 429 to scripted downloads), nothing saved. Machine: owner's Windows desktop, Claude desktop-app browser pane (Chromium). **Mobile, Safari and real webcams not tested.**

**Ground truth (hand-counted by me from 0.5 s / 0.25 s contact sheets of cropped frames):** goblet squat (CC BY-SA 4.0, Taco Fleur) 0–23.1 s = 2 · CDC half squat (PD) 17–36 s = 2 (a 3rd rep is cut off; my first eye-count of 3 was corrected by the joint data), 42–49 s = 0 (descends, scene cuts before rising), 70–78.6 s = 1 · Interval push-ups (CC BY-SA 4.0, Taco Fleur; backlit silhouette, side view) 1.5–50 s = 6. **Excluded:** Army eight-count T push-up (compound drill, slow-motion + angle changes, ambiguous count); CDC curls (two people in frame; I could not hand-count reliably → observation only); plank (no single-person clip).

**Calibration history (honest):** thresholds were adjusted on these same clips after the first run, so the numbers below are optimistic and must be re-checked on new clips. (1) Squat “up” 160° → 145° (standing knees read only 149–163° in world coordinates; 160° missed whole reps). (2) Added ready-first + 600°/s glitch rule. (3) Two-arm curl merge (per-arm rule had double-counted 4 instead of 2). Rules were frozen before the 20-run matrix.

| Clip / window | Truth | lite·GPU | full·GPU | lite·CPU | full·CPU |
|---|---|---|---|---|---|
| Goblet squat 0–23.1 s | 2 | 2 | 2 | 2 | 2 |
| Half squat 17–36 s | 2 | 2 | 2 | 2 | 2 |
| Half squat 42–49 s | 0 | **1 (false, at the 49 s cross-fade)** | 1 | 1 | 1 |
| Half squat 70–78.6 s (front view) | 1 | 1 | 1 | 1 | 1 |
| Push-ups 1.5–50 s (silhouette) | 6 | 6 | 6 | 6 | 6 |
| **Total** | **11** | **12 (11 correct, 1 false)** | 12 | 12 | 12 |
| Person detected | — | 97.7–100 % | 97.7–100 % | 97.7–100 % | 97.7–100 % |
| ms/frame p50 (p95) | — | 10.4–11.1 (≤ 15.6) | 11.3–13.3 (≤ 20.4) | 18.9–20.5 (≤ 26.9) | 25.9–27.4 (≤ 33.6) |

Observation (no truth): CDC curls 47–64.7 s, lite·GPU, after the merge fix → 2 reps; the elbow trace shows 2 complete two-arm curls + 1 unfinished at the end (consistent). Detected 98.5 %, unclear 1.5 %, 9.1 ms/frame. With two people in frame, `numPoses: 1` follows one of them — the app must ask for one person in view.

**Findings:** (1) lite and full counted identically; full was ~10–25 % slower and marked more push-up frames unclear (4.1 % vs 0.5 %). (2) GPU ≈ 2× faster than CPU here; even CPU (~20–27 ms) fits a 15 fps budget (66 ms) on this desktop. (3) The only error came from a video scene cross-fade — not something a live camera produces, but person-leaving-frame/occlusion needs real-camera testing. (4) Squat thresholds must allow imperfect “standing” readings.

**Selection (recommendation, pending stage B validation):** MediaPipe Pose Landmarker **lite**, GPU delegate with CPU fallback, + our rule layer. Reasons: only web-ready option with a permissive licence; identical counts to full on this bench at lower cost; 5.8 MB model. Re-test on phones and Safari before relying on it.

**Update 2026-11-25:** after the owner's phone test (fast reps without a pause at the top were missed) `confirmFrames` went 2 → 1 and the app processes up to 30 fps; bench re-run (lite·GPU, 15 and 30 fps) gave identical counts. Live frames are now processed only when new (`requestVideoFrameCallback`) and timed by capture time.

**Not tested yet:** phones (Android/iOS), Safari, live webcam latency, lighting/occlusion/angles beyond these clips, plank hold on real video, people of different body types, the full/heavy model licences (only the Lite card checked).

### Assumptions (unverified)
- No ready-made model was found that is both **trained for exercise recognition** and **permissively licensed + web-ready**. The likely route is MediaPipe landmarks plus our own exercise layer (angle state machines, optionally a small classifier trained on licensed or consented data).
- A browser-side classifier (e.g. SigLIP2 → ONNX → transformers.js) may be too heavy for phones. This needs measurement.

### Recommendation (preliminary, pending tests)
Use **MediaPipe Pose Landmarker (web)** as the landmark layer, with exercise-specific rule state machines for Push-up, Squat, Bicep Curl, and a hold detector for Plank. Evaluate a trained classifier only for automatic exercise *recognition*. Reject options with AGPL, evaluation-only or missing licenses.

### Test media candidates (Wikimedia Commons; licenses from file pages, 2026-11-22)
- Push-up: `Interval_Push-ups.webm` (CC BY-SA 4.0, Taco Fleur), `Conditioning_Drill-_Eight_Count_T_Push-Up.webm` (public domain, US Army)
- Squat: `Kettlebell_Goblet_Squat.webm` (CC BY-SA 4.0), `Muscle_Strengthening_at_Home_-_Half_squat.webm` (public domain, CDC)
- Bicep curl: `Muscle_Strengthening_at_Home_-_Bicep_Curls.webm` (public domain, CDC)
- Plank: no single-person clip found; `Naval_Station_Rota_Navy_250_Plank_Challenge_(986473).webm` (public domain, group clip)
- Note: bulk downloads from `upload.wikimedia.org` returned **HTTP 429** for a script User-Agent. Use a policy-compliant User-Agent or download manually.

### Local state
- `research/pose-bench/models/mediapipe/` holds pose_landmarker lite/full/heavy `.task` files (44 MB, from storage.googleapis.com, git-ignored). Nothing else has been downloaded or run.

---

## R-02 · ozansozuozgit/flow-exercise-dataset (owner suggestion, checked 2026-11-22)
Source: https://github.com/ozansozuozgit/flow-exercise-dataset (README, LICENSE, ARTWORK-LICENSE, NOTICE.md, data files).

**Verified facts**
- Licences: code + data MIT (upstream: hasaneyldrm/exercises-dataset, attribution must be kept); custom SVG artwork CC0-1.0 with "no warranty or third-party rights clearance". Upstream GIFs/images are NOT included and not licensed.
- Content: 1,324 exercises (1,257 animated, 67 text-only); fields id, name, bodyPart, equipment, target, secondaryMuscles, movementPattern, instructions. No difficulty field. English only.
- Media: 3 SVG frames per exercise, looped [0,1,2,1]; flat warm-white silhouettes (#F4F2ED); frames not labelled start/end; no muscle highlighting.
- Provenance: artwork generated with OpenAI Image Gen, then silhouette-processed and vectorised; only 13 of 1,257 prompts retained; repo states no proven clean-room origin, no professional form review, and frames "may … show imperfect form". Muscle labels "have not received a full professional review".
- Activity: 9 stars, 2 commits, "preview release".

**Assessment (recommendation, pending owner decision)**
- Strong fit for licence (commercial use allowed) and breadth; good as a candidate source for the library *catalogue* and supplementary motion loops.
- Not safe to adopt wholesale for a beginner coaching app: unreviewed AI art may show poor form, provenance is incomplete, very new repo. Muscle data and instructions still need expert/source verification (same rule as our own content).
- If adopted: curate a beginner subset, review every animation visually, recolour SVGs to theme tokens (white silhouettes disappear on Pure Wellness), keep our start/end + muscle-highlight cards for core moves, translate to Thai, preserve MIT/CC0 notices and upstream attribution.

**Side-by-side evaluation (2026-11-22)** — page `/library/compare` in the prototype
- 12 sample frame sets downloaded (36 SVG, 472 KB) into `web/public/flow-sample/` (git-ignored); scanned: no scripts, event handlers or external references. Rendered via `<img>` or CSS mask only.
- Matches: 10 exact (goblet squat, push-up, kneeling push-up, biceps curl, DB RDL, one-arm bent-over row, seated DB shoulder press, DB lateral raise, DB rear lunge, low glute bridge); 2 closest only (plain plank → "front plank with twist"; DB floor press → "kettlebell one arm floor press"); no plain bodyweight squat found.
- Observations: Flow figures look more realistic/anatomical and animate more smoothly (3 frames) than our parametric figures; recolouring via CSS mask to theme tokens works. They lack muscle highlighting and labelled start/end frames; some variants differ from our exercise (row without bench, plank with twist).
- Not done: frame-by-frame form review by a qualified person; full-catalogue scan.

**Decision (owner, 2026-11-22):** hybrid adopted for the prototype — 10 Flow frame sets copied to `web/public/art/flow/` (committed, CC0, with NOTICE.md); rendered via CSS mask in `web/src/components/visual.tsx` with our body-map overlay. Plank and floor press keep our figures (Flow only had different variants). Form review still required before production.

**Expansion (owner, 2026-11-24):** 28 more frame sets (total 40, list in `web/public/art/flow/NOTICE.md`). Checked 2026-11-24: repo `main` last pushed 2026-09-13; every frame's SHA-256 matched the dataset's `data/checksums.json`; files scanned (no scripts, event handlers, external refs, foreignObject or embedded images); each move visually checked on a contact sheet. Dataset has no plain bodyweight squat → used 1685 "squat to overhead reach". Still AI-generated and not professionally form-reviewed.

---

## R-03 · Animation & scroll libraries (checked 2026-11-23 via npm registry)
| Package | Version | Licence | Last publish | Repo | Use |
|---|---|---|---|---|---|
| `motion` | 14.14.0 | MIT | 2026-11-13 | github.com/motiondivision/motion | React reveals, scroll-linked transforms, page transitions (peer: React 18/19 ✓) |
| `lenis` | 1.3.27 | MIT | 2026-10-29 | github.com/darkroomengineering/lenis | Smooth scrolling on the landing page only |

Assumptions: both run client-side only and add modest bundle weight (not measured yet). Rejected for now: GSAP (free but not OSI-licensed; Motion covers our needs), Three.js (CLAUDE.md: avoid without a justified 3D need).
Decision: adopt Motion + Lenis for the prototype (owner asked for "the best tools"); measure bundle/perf before production.

---

## R-04 · Stage 2 stack and Gemini terms (checked 2026-11-23)
**npm registry (version · licence · last publish):** @supabase/supabase-js 2.119.2 · MIT · 2026-11-19; @supabase/ssr 0.12.7 · MIT · 2026-09-08; supabase (CLI) 3.3.0 · MIT · 2026-11-23; @google/genai 3.6.1 · Apache-2.0 · 2026-11-18; zod 4.6.7 · MIT · 2026-10-12; vitest 5.1.1 · MIT · 2026-11-18; @playwright/test 1.65.1 · Apache-2.0 · 2026-11-23; @testing-library/react 16.3.3 · MIT · 2026-08-27; @axe-core/playwright 4.14.0 · MPL-2.0 · 2026-11-19.

**Gemini (official pages; ai.google.dev now redirects to aistudio.google.com/docs/…):**
- Terms (effective 2026-03-23): unpaid services' content may be used to improve Google products and be read by human reviewers; "Do not submit sensitive, confidential, or personal information to the Unpaid Services." Paid services (Cloud project with active billing) are not used for product improvement (logged for a limited time for abuse detection). Users must be **18+**; apps must not be directed at / likely accessed by under-18s. EEA/CH/UK users: paid services only.
- Models page: stable fast/low-cost IDs include `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.6-flash`, `gemini-3.8-flash`; page recommends latest models for new projects.
- Pricing page (partly verified): `gemini-3.5-flash-lite` paid $0.30 / 1M input tokens, $2.50 / 1M output; free tier exists but "Used to improve our products: Yes".
- Third-party blogs disagreed on several figures — official pages take precedence; re-check before launch.

**Recommendation:** paid tier for any real user data; default model `gemini-3.5-flash-lite` via `GEMINI_MODEL`; app restricted to 18+ (owner decision).
**Assumption needing legal review:** Thailand PDPA treats health data (injury notes, body metrics) as sensitive personal data requiring explicit consent.

## R-05 · Exercise tutorial videos (owner request, checked 2026-11-26)
**Method (verified facts):** candidate videos found by web search; every ID confirmed through YouTube's official oEmbed endpoint (`youtube.com/oembed`), which returns the live title and channel; the stored title/channel in `web/src/mock/exercise-videos.ts` were re-compared against oEmbed on 2026-11-26 (differences = double spaces only). Unit test `web/src/mock/exercise-videos.test.ts` checks ids exist in the catalog and are well-formed.
**Sources accepted:** organisations with professional credentials or clinical standing — NASM (National Academy of Sports Medicine), ACE (American Council on Exercise), Cleveland Clinic, Dana-Farber Cancer Institute, PartnerMD, Ask Doctor Jo (licensed physical therapist). Rejected: anonymous/influencer channels, Shorts without a named organisation, titles that don't name the move.
**Result:** 30 of 40 exercises have a video — 22 exact matches, 8 close variants labelled in the UI (wall push-up → incline push-up; one-arm, kettlebell and barbell rows → dumbbell bent-over row; squat & reach → prisoner squat; crunch → ball crunch; incline side plank → side plank; band-assisted pull-up and chin-up → pull-up). No credible verified video found for: shoulder press, plank shoulder tap, mountain climber, band squat, band shoulder press, band biceps curl, kettlebell press, leg extension, chest press machine, lat pulldown — these show no video card.
**Use / limits:** link out only (opens youtube.com in a new tab); no embed and no thumbnails, so the app loads nothing from Google. Linking does not imply the source endorses FitDuel (none is claimed). Videos can be removed or changed by their owners — re-run the oEmbed check before any launch. Video content itself is not reviewed against our cues; the professional content review still applies.
