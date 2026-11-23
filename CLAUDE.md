# CLAUDE.md — Fitness AI

## Mission
Build a polished, beginner-friendly, Thai-first responsive fitness web app. Prioritize safe, clear coaching and excellent UX over feature count. English is also supported. Default locale: `th`.

## Mandatory workflow
`INSPECT → CLASSIFY → LOAD MINIMAL CONTEXT → RESEARCH → PLAN → SHOW USER → WAIT FOR APPROVAL → IMPLEMENT IN SMALL SLICES → TEST → DOCUMENT → GIT CHECKPOINT`.

1. At session start read this file, `Docs/SESSION_HANDOFF.md`, `Docs/DECISIONS.md`, then only the relevant skill and files. Never reread the whole repository without a reason.
2. Before implementation, summarize repository state, relevant files, assumptions, risks, and a numbered plan. Wait for explicit approval for all substantial work.
3. First task is **design prototype only**. Do not implement production systems until the user approves the prototype and scope.
4. Never add a feature not requested. Proposed game modes and optional enhancements require explicit approval.
5. If requirements conflict or a decision materially changes UX, cost, privacy, architecture, or scope, ask one concise question and wait.
6. Keep output concise. Prefer a short status, changed-file list, tests, blockers, and next decision.

## First-stage boundary
Build only a clickable visual prototype using local mock data. No production authentication, database, Gemini API, camera tracking, leaderboard backend, or real user data. Make the prototype easy to revise. Stop and request design approval.

## Product invariants
- Public visitors see a polished showcase/landing experience only. App data is available only after Google sign-in.
- Enforce authorization on the server/database, not merely by hiding UI. Use per-user data ownership and database Row Level Security (RLS).
- Gemini calls must go through a server-side route. Secrets only in environment variables; provide `.env.example` with placeholders, never real keys.
- Thai and English are first-class locales. Thai is the default. Persist user preference.
- Theme switcher: Obsidian Performance (default), Pure Wellness, Neon Energy. All screens must respect semantic design tokens.
- Equipment preferences are collected during first onboarding and editable later.
- Workout plans must respect goals, schedule, equipment, target muscle groups, experience, ability, and reported limitations. Never diagnose or promise injury prevention.
- Exercise instructions need credible source attribution and verified links. Do not fabricate YouTube links or claim a video is endorsed by a source.
- Nutrition guidance is general educational content, not medical treatment. Avoid extreme diets, unsafe calorie targets, and disease-specific prescriptions.
- Camera tracking is a final-phase feature, not an MVP dependency. Prefer on-device inference; camera permission must be explicit; do not upload/store camera footage by default.
- The requested Rep Battle is in scope. Workout Bingo and Endurance Survival are proposals only until separately approved.
- Daily flame/streak: sign-in can show the daily flame state; completing the daily quest preserves/advances the streak. If the daily quest is not completed by the user's local-day cutoff, the flame extinguishes and the streak breaks. Define timezone and edge cases in tests.
- Responsive across phone, tablet, and desktop; keyboard accessible; respect reduced-motion preferences.

## Design quality bar (owner, 2026-11-23)
- Target **cinematic, world-class** visuals (competition level), not template UI. Details: `Docs/VISUAL_DIRECTION.md` §16.
- Before UI work, study these references for craft and motion (inspiration only — never copy layouts, assets or branding):
  - https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/
  - https://dribbble.com
- Use scroll-driven animation (reveals, pinned scroll storytelling, parallax) with the best maintained tools after licence/version checks (currently Motion + Lenis, see `Docs/RESEARCH.md` R-03). Always respect `prefers-reduced-motion`.
- Exercise visuals: include only exercises that exist with animation frames in flow-exercise-dataset (see `Docs/DECISIONS.md`).

## Research and evidence
- Verify current package versions, docs, GitHub repository activity, license, attribution, model terms, and browser/device support before adoption.
- Separate verified facts, assumptions, and recommendations in `Docs/RESEARCH.md` (create when research starts).
- Never copy assets into production until their exact license and provenance are checked. Check code, model weights, images, GIFs, fonts, and video separately.
- Prefer official docs and maintained repositories. Record source URL, checked date, license, intended use, limitations, and decision.

## Architecture defaults (not immutable)
Use a TypeScript-first web stack. Candidate defaults: Next.js, Tailwind CSS, accessible component primitives, Supabase (Postgres/Auth/RLS), server-side Gemini integration, and MediaPipe Pose Landmarker for a later camera phase. Confirm versions and compatibility before implementation. Avoid Three.js unless a specific 3D interaction materially improves the experience; prefer SVG/CSS/Lottie for exercise illustrations.

## File map — where to look / write
- `Docs/PRODUCT_BRIEF.md`: product requirements and scope.
- `Docs/DECISIONS.md`: approved/rejected/pending decisions; update when decisions change.
- `Docs/FILE_MAP.md`: concise map of source folders and important modules; update after structural changes.
- `Docs/SESSION_HANDOFF.md`: current state, completed work, blockers, exact next step; update after each substantial session.
- `Docs/RESEARCH.md`: verified GitHub/library/model/license research; create when needed.
- `Docs/ARCHITECTURE.md`: system boundaries, data flow, auth, security; create after architecture approval.
- `Docs/UX_SPEC.md`: flows, navigation, responsive behavior, design tokens; create after design approval.
- `Docs/TEST_PLAN.md`: test matrix and results; create before production implementation.
- `.claude/skills/design-prototype/SKILL.md`: first-stage visual prototype.
- `.claude/skills/repo-research/SKILL.md`: GitHub/dependency/license research.
- `.claude/skills/implementation/SKILL.md`: controlled feature implementation.
- `.claude/skills/pose-tracking/SKILL.md`: final-stage camera tracking.
- `.claude/skills/release-github/SKILL.md`: tests, checkpoint, GitHub publishing.

## Git and context-limit safety
- Check `git status` before changes. Never overwrite user work or discard uncommitted changes.
- Make small, descriptive commits at stable checkpoints. Do not commit `.env`, keys, personal data, generated camera footage, or private user records.
- Push when the user explicitly requests it, or at an agreed completion checkpoint with authorization and a configured remote. Verify the remote, branch, commit, and push result.
- If context usage is near its limit (user's requested ~3% remaining threshold) or a session may end, stop feature work and prioritize a safe checkpoint: tests/status, update handoff/docs, commit, and push only if authorized and possible. Do not pretend to know an exact context percentage if unavailable.
- Another AI must be able to continue from `CLAUDE.md`, `SESSION_HANDOFF.md`, `DECISIONS.md`, and the relevant skill without reading the full chat.

## Definition of done
A feature is not done because it renders once. Verify relevant unit/integration/e2e tests, responsive layouts, keyboard/accessibility basics, loading/empty/error states, auth/data isolation where applicable, and document limitations. Report exactly what was tested and what was not.
