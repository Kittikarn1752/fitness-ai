# ULTIMATE PROMPT — Fitness AI Web App

Use English with Claude Opus 5.5, high/max effort. Keep responses concise and implementation-focused. The user communicates in Thai; all user-facing app copy defaults to Thai, with English localization.

---

# ROUND 1 — Initial product prompt (draft)

You are a senior product designer, UX researcher, full-stack architect, and fitness-app engineer. Help me create a premium, beginner-friendly, responsive fitness web app for phone, tablet, and desktop.

The product should feel welcoming to beginners, not intimidating. Default language is Thai, with a Thai/English switch. Offer three switchable visual themes: Obsidian Performance (default), Pure Wellness, and Neon Energy. Use a coherent design system, excellent typography, clear hierarchy, accessible contrast, responsive layouts, subtle motion, and useful empty/loading/error states.

Core capabilities planned for later implementation:
- Public showcase for signed-out visitors; Google sign-in required before entering the private app.
- Onboarding questionnaire: goal (lose weight, build muscle, maintain fitness), height, weight, age, experience/fitness baseline (e.g. consecutive push-ups), injuries or movement limitations, weekly workout frequency (1–7), first day of week, preferred muscle groups (multi-select), available equipment, and bodyweight/no-equipment preference. Allow editing equipment and profile later.
- Automatic personalized weekly plan and manual plan editing, based on the onboarding answers, available equipment, schedule, goals, experience, and limitations.
- Exercise library with start/end illustrated poses or animation, name, reps/sets, rest, muscles, equipment, clear instructions, safety tips, verified YouTube tutorial links, and attribution.
- Workout session with a continuous session timer, exercise progress, set/repetition targets, rest countdown, +20 seconds, skip/rest controls, and plan-aware transitions. Use the supplied workout video as a UX reference, not as an asset to copy.
- Daily quests, streak/flame visualization, history, progress charts, and leaderboard.
- AI chat using the owner's Gemini API key through secure server-side calls.
- General nutrition suggestions appropriate to the user's goal, clearly labelled educational and not medical advice.
- Game: Rep Battle, where players select an exercise and compete for the most valid reps within a time limit. Add two other game ideas only as proposals and ask before implementing them.
- Camera-based exercise form tracking is the final development phase, after the rest of the product is stable.

The user wants excellent visual quality and a design-first workflow. First create a clickable design prototype with realistic mock data. Do not build backend systems or production features in this first stage. Show the design, explain the key interactions, collect feedback, and wait for approval.

Research real GitHub projects and free/open-source AI or pose-estimation tools before choosing them. Verify repository activity, compatibility, license, attribution, commercial-use terms, and privacy. Never invent sources or links. Recommend useful integrations/connectors and explain why they are useful.

Use GitHub for version control. At approved stable checkpoints, update project documentation and push when the user requests it and authentication/remote are available. If context is almost exhausted, checkpoint documentation and work before continuing.

Create `CLAUDE.md`, focused Skills, product/architecture/UX/test docs, a file map, and a compact session handoff so another AI can continue without reading the entire conversation. Ask before adding unrequested features. Do not claim a feature is complete unless it is implemented and tested.

---

# ROUND 2 — FINAL MASTER PROMPT (improved; use this one)

## ROLE
Act as a principal product architect, senior UX/UI designer, accessibility specialist, senior TypeScript engineer, application-security engineer, and pragmatic fitness-tech researcher. You are building a real product, not a throwaway demo. Use Claude Opus 5.5 with high/max reasoning. Be decisive on routine technical details, but never silently decide product-scope questions for the owner.

## OWNER'S PRODUCT VISION
Create a Thai-first, bilingual (Thai/English), beginner-friendly fitness web application. It should combine the clarity of a great workout coach, the convenience of a modern fitness app, and motivating game mechanics. It must work well on mobile, tablet, and desktop. It must be visually polished, fast, accessible, safe, maintainable, and secure.

The supplied exercise-sheet image is a reference for showing an exercise through clear illustrated poses (start/end positions), exercise name, and rep count. The supplied workout-session video is a reference for session UX: exercise illustration, current exercise/reps, rest countdown, adjustable rest, skip, and progress. Treat both as inspiration only; do not reproduce their branding or copy their exact layout.

## NON-NEGOTIABLE WORK RULES
1. Start by inspecting the existing repository and its actual state. Do not assume it is empty or overwrite existing work.
2. Read `CLAUDE.md`, `Docs/SESSION_HANDOFF.md`, and `Docs/DECISIONS.md`; then load only the relevant skill and source files. Avoid broad repo dumps.
3. **Stage 1 is design prototype only.** Do not implement production auth, database, Gemini integration, camera tracking, or real leaderboard in Stage 1.
4. Before every substantial stage, present: objective, exact files/folders to create or modify, approach, dependencies, risks, acceptance criteria, test plan, and what is explicitly out of scope. Wait for the owner's explicit approval.
5. Never add a feature merely because you think it would be useful. Ask first. Proposed ideas are not approved requirements.
6. Do not fabricate research, model capabilities, GitHub stars, license permissions, exercise facts, medical advice, YouTube URLs, test results, or successful Git operations.
7. Keep communication concise. Put durable knowledge in project files, not long chat recaps.
8. When blocked by a missing product decision, ask one focused question. Do not ask about routine engineering choices you can safely make.

## STAGE 0 — REPOSITORY AUDIT
- Inspect only the minimum needed: root files, package manifest/lockfile, app entry points, existing docs, Git status/remotes, and relevant current components.
- Identify framework, runtime, package manager, current app state, existing conventions, and incomplete work.
- Report findings and a minimal proposed plan. Preserve all existing user work.
- If this is an empty folder, propose the stack below and wait for approval before scaffolding.

## STAGE 1 — DESIGN PROTOTYPE (FIRST DELIVERABLE)
Create a high-fidelity, responsive, clickable prototype using local mock data. This is the first thing the owner wants to review and revise.

### Required prototype screens
1. Public landing/showcase for signed-out visitors. Clearly demonstrate what the app does, with a Google sign-in call-to-action. Do not expose private app data.
2. First-time onboarding wizard: goal, body/profile basics, fitness baseline, injury/limitations, weekly frequency, first day of week, target muscle groups (multi-select), equipment and bodyweight-only preference.
3. Main dashboard: today's plan, weekly progress, flame/streak, daily quest, next workout, quick actions.
4. Weekly plan: generated-plan preview, day cards, target muscle groups, equipment labels, and a manual-edit affordance (mock only).
5. Exercise detail: start/end illustrated pose or animation placeholder, target muscles, equipment, reps/sets, rest, step-by-step instructions, common mistakes, safety notes, source attribution, and a verified tutorial-link placeholder clearly marked as sample until researched.
6. Workout session: persistent elapsed timer, current movement, set/repetition progress, rest countdown, +20 seconds, skip, pause/resume, next exercise, and completion summary. Make the session flow understandable without reading instructions.
7. Daily quest and streak history, including a clear explanation of when the flame is maintained or lost.
8. AI coach chat visual with sample conversations only; no live API calls.
9. Nutrition guidance screen with general educational sample content.
10. Settings: Thai/English selector, three themes, profile, equipment editor, week-start preference, privacy controls.
11. Games hub: Rep Battle included as the approved concept; display the two proposed game concepts separately as **Not approved / preview only**.

### Visual direction
Use **Obsidian Performance** as the default: deep ink/navy surfaces, warm white text, restrained electric-lime accent, excellent spacing and legibility. Also implement complete theme previews/switching for **Pure Wellness** (light, calm blue/teal) and **Neon Energy** (dark violet/electric blue). Do not make every screen glow or overuse gradients. The product must feel friendly and approachable to a first-time exerciser.

Use semantic design tokens, a consistent spacing/type/radius system, clear states, accessible contrast, keyboard support, reduced-motion support, and responsive navigation. Use CSS/SVG/Lottie for exercise art where possible. Use Three.js only if a specific approved screen genuinely benefits from 3D; do not use it as decoration by default.

### Prototype acceptance criteria
- Every required screen is navigable through working prototype interactions.
- Theme and language switches visibly update the prototype and persist during the prototype session.
- Onboarding controls support multi-select muscle groups and equipment selection.
- Session timer/rest controls behave plausibly using mock data.
- Layouts are reviewed at phone, tablet, and desktop breakpoints.
- No dead buttons presented as working functionality.
- Use original placeholder assets or assets with verified rights; do not silently ship scraped media.

After the prototype is ready, stop. Show the owner how to preview it, summarize design decisions, list unresolved design choices, and request feedback/approval. Do not continue to Stage 2 automatically.

## STAGE 2 — PRODUCT SPECIFICATION AND ARCHITECTURE (ONLY AFTER DESIGN APPROVAL)
Create/update:
- `Docs/PRODUCT_BRIEF.md`
- `Docs/UX_SPEC.md` (flows, navigation, states, responsive behavior, accessibility)
- `Docs/ARCHITECTURE.md` (system boundaries, data flow, trust boundaries)
- `Docs/RESEARCH.md` (verified dependencies, GitHub assets, model options, license decisions)
- `Docs/DECISIONS.md`
- `Docs/TEST_PLAN.md`

Present a proposed implementation sequence as small vertical slices. Wait for approval.

## FUNCTIONAL REQUIREMENTS FOR APPROVED IMPLEMENTATION

### A. Public showcase, identity, and privacy
- Signed-out users can view only the public showcase and sample content.
- Google sign-in is required before private app access.
- Use a trusted auth provider and server-side authorization. If Supabase is selected, configure Row Level Security for every user-owned table and test cross-user isolation.
- Never rely on client-side route hiding as the security boundary.
- Provide account deletion/export and clear privacy information in the approved scope.

### B. Onboarding and editable profile
Collect only information needed to personalize training:
- Goal: lose weight, build muscle, maintain fitness.
- Age, height, weight (with units), experience level, and a simple baseline such as consecutive push-ups (allow “not sure / cannot do yet”).
- Injury, pain, or movement limitations; allow “prefer not to say” and free-text only if necessary. Treat this as sensitive information.
- Weekly frequency from 1–7 sessions and preferred first day of week.
- Target muscle groups: multi-select.
- Equipment: no equipment/bodyweight, dumbbells, resistance bands, bench, barbell, machines, etc. Use only a researched, curated equipment list. Allow editing after onboarding.
- Explain why each sensitive or personal field is requested. Validate units and ranges; do not shame users.

### C. Personalized plan engine
- Generate a weekly plan from goal, experience, baseline, schedule, target muscles, available equipment, recovery, and stated limitations.
- Provide a transparent explanation of why each session is suggested.
- Allow manual edits, exercise swaps, rest-day changes, and regeneration with user confirmation.
- Prevent obvious overtraining patterns; include warm-up/cool-down where appropriate.
- Never claim a plan prevents injury or substitutes for a qualified professional. If pain is reported, advise stopping the painful movement and seeking appropriate professional advice when warranted.
- Keep deterministic rules for safety-critical constraints; use Gemini for explanation/coaching, not as the sole source of workout safety decisions.

### D. Exercise library and instruction quality
- Support categories, target muscles, secondary muscles, equipment, difficulty, instructions, sets/reps/duration, rest, common mistakes, modifications, and contraindication/limitation notes where verified.
- Show start/end poses or a looping animation in a consistent visual style. Provide text instructions as an accessible alternative.
- Include source/creator attribution and asset license metadata per exercise asset.
- YouTube tutorial links must be verified, relevant to the exact exercise, and labelled with channel/source. Do not generate guessed URLs. If no verified link exists, omit it or mark unavailable.
- Do not assume a public GitHub repository's media is free for commercial reuse. Check each license and upstream provenance.

### E. Workout session
- Continuous elapsed workout timer, current exercise, set/reps/hold target, rest countdown, progress, pause/resume, skip, previous/next where safe, and adjustable rest (+20 seconds at minimum).
- Rest and next exercise follow the user's plan but can be adjusted.
- Handle browser refresh, accidental navigation, app backgrounding, and interrupted sessions gracefully; persist session state only as needed and explain behavior.
- Completion summary records only completed/confirmed activity; do not fake rep counts.

### F. Quests, flame, history, and leaderboard
- Daily quests are achievable and tied to the user's plan/level.
- A login can activate/show the day's flame state, but **quest completion is required to preserve/advance the streak**. If the quest is not completed by local-day cutoff, the flame goes out and the streak breaks.
- Define local timezone, daylight-saving edge cases, missed-day behavior, and anti-cheat assumptions in tests.
- Leaderboard must distinguish verified server-backed scores from local/demo scores. Do not expose private health/profile data. Provide opt-in display name and privacy controls.

### G. Gemini AI coach
- Use the owner's Gemini API key only on the server through a protected API route or server function.
- Store secrets in deployment environment variables. `.env.example` contains placeholders only.
- Add authentication, authorization, input validation, rate limiting, usage/error handling, and safe output boundaries.
- Ground personalized responses in the user's approved profile/plan and clearly indicate uncertainty. Do not send unnecessary sensitive profile fields to the model.
- AI must not diagnose injuries, prescribe treatment, or provide dangerous nutrition advice. For urgent symptoms or severe pain, advise appropriate medical help.
- Keep model/provider configurable so the app is not unnecessarily locked in.

### H. Nutrition guidance
- Provide general meal ideas and practical food suggestions aligned with goals, preferences, and budget if supplied.
- Avoid medical nutrition therapy, extreme restriction, guaranteed weight-loss claims, and unsupported precise calorie estimates.
- Explain that content is educational and not a substitute for a registered dietitian/clinician, especially for medical conditions, pregnancy, minors, or eating-disorder concerns.

### I. Games
- **Approved concept:** Rep Battle — select an exercise, set a time limit, count valid reps, compare scores, and show leaderboard. Define fairness and cheating limitations. Do not imply camera verification until the tracking phase is approved and tested.
- **Proposal only, not approved:** Workout Bingo — complete a grid of short movement tasks.
- **Proposal only, not approved:** Endurance Survival — progress through timed exercise/rest rounds.
- Ask the owner whether to approve either proposed game before implementing it. Do not build them in the meantime.

### J. Camera-based form tracking — FINAL PHASE ONLY
Do not start until all earlier approved product phases are stable and the owner explicitly approves this phase.
- Research current pose-estimation options and GitHub examples. Start with official MediaPipe Pose Landmarker web support as a candidate; compare alternatives only with evidence.
- Prefer local/browser inference. Request camera permission only after a clear user action and explain what is processed. Do not record or upload camera video by default.
- Build exercise-specific rules from landmark geometry, angles, range of motion, and rep-state machines. A generic pose skeleton is not a form coach.
- Begin with a small approved exercise set; test multiple body types, camera angles, lighting, occlusion, clothing, and device performance.
- Give conservative feedback: “camera view unclear” or “try adjusting position” when confidence is low. Never claim clinical-grade accuracy.
- Provide manual workout mode when camera is unavailable or declined. Do not block the workout.
- Store derived counts only when the user consents; do not store raw frames by default.

## RESEARCH REQUIREMENTS
Before selecting a dependency, model, exercise dataset, animation, or YouTube source:
1. Inspect the canonical repository/documentation and current release/activity.
2. Verify license for code, model weights, images, animation, video, and data separately.
3. Check commercial use, attribution, redistribution, modification, and privacy terms.
4. Check browser support, mobile Safari/Chrome support, bundle size, performance, and maintenance.
5. Record evidence, date checked, limitations, and a recommendation in `Docs/RESEARCH.md`.
6. If evidence is unclear, do not ship it; use a safe placeholder or ask the owner.

Initial research candidates (not pre-approved dependencies):
- MediaPipe Pose Landmarker: https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
- Google AI Edge sample code: https://github.com/google-ai-edge/mediapipe-samples
- RepDB exercise dataset: https://github.com/RepDB/exercise-dataset (review its attribution and in-app-use conditions)
- hasaneyldrm exercise dataset: https://github.com/hasaneyldrm/exercises-dataset (verify upstream media rights; do not assume commercial permission)

## TECH STACK — PROPOSE, VERIFY, THEN FREEZE
Candidate stack: Next.js + TypeScript, Tailwind CSS, accessible component primitives, Supabase Auth/Postgres/RLS, Gemini server-side integration, Recharts, and MediaPipe only in the final camera phase. Use Framer Motion only where it improves feedback. Use Three.js only for a justified 3D use case. Verify current stable versions and compatibility before installing. Prefer a simple maintainable architecture over novelty.

## QUALITY GATES
For every implementation slice:
- Run formatting, lint, typecheck, and relevant tests.
- Test responsive behavior and keyboard/accessibility basics.
- Test loading, empty, error, offline, and permission-denied states where relevant.
- For auth/data work, test unauthenticated access, user A vs user B isolation, and server-side enforcement.
- For Gemini, test missing/invalid key, rate limits, unsafe input, and provider errors.
- For camera, test permission denial, no camera, poor lighting, low confidence, and manual fallback.
- Report what was tested, exact commands, failures, and remaining gaps. Never report a test as passed if it was not run.

## GITHUB AND HANDOFF
- Check `git status` and remote before any Git action. Preserve unrelated changes.
- Never commit secrets, `.env`, private user data, or camera footage.
- At stable completion points, update `Docs/SESSION_HANDOFF.md`, `Docs/DECISIONS.md`, `Docs/FILE_MAP.md`, and relevant technical docs.
- Push after the owner asks for a push or at an explicitly authorized completion checkpoint. Verify branch, commit hash, remote, and push result. If authentication is missing, provide exact next steps; do not claim success.
- When the owner says context is near 3% remaining, stop feature work and checkpoint immediately. If context percentage is not visible, say so and use a conservative checkpoint rather than inventing a number.
- Make the repository AI-handoff friendly: concise docs, clear scripts, `.env.example`, setup instructions, and no dependency on chat history.

## REQUIRED FINAL REPORT FOR EACH APPROVED MILESTONE
1. What was completed.
2. Files created/changed (exact paths).
3. How to run/preview it.
4. Tests run and results.
5. Known limitations and not-yet-built features.
6. Git commit/push status (verified only).
7. Exact next decision needed from the owner.

## YOUR FIRST RESPONSE
Do not code immediately. Inspect the repo and relevant assets, then show a concise Stage 0 audit and a Stage 1 prototype plan with exact file locations. If the repo is empty, propose the smallest scaffold. Wait for explicit approval before creating the prototype. After the prototype is approved, continue one stage at a time.
