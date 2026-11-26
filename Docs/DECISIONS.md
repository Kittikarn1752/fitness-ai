# Decisions and Approval Log

## Approved by owner (initial brief)
- Thai is the default language; English is also supported.
- Google sign-in is required before accessing the private app; signed-out users see a showcase.
- Onboarding collects goals, body/profile basics, baseline, injury/limitations, schedule, target muscles (multi-select), and equipment.
- Equipment is chosen during first onboarding and can be edited later.
- Automatic plan generation and manual plan editing are both required.
- Exercise visuals, explanations, verified tutorial links, and source attribution are required.
- Workout session timer, rest countdown, adjustable rest, and skip/next controls are required.
- Gemini API key belongs to the owner and must be protected server-side.
- Daily quests, flame/streak, leaderboard, and Rep Battle are required.
- Camera tracking is deferred to the final development phase.
- Responsive support for phone, tablet, desktop.
- Three themes: Obsidian Performance (recommended default), Pure Wellness, Neon Energy.
- First-stage deliverable is a visual prototype for review before implementation.

## Approved by owner — visual direction (2026-11-22)
Owner approved `Docs/VISUAL_DIRECTION.md` and `Docs/REFERENCE_GENERATION_PROMPTS.md` as written:
- Visual concept "Calm Power" and the three-theme semantic token table.
- Font pairing Kanit (display) + IBM Plex Sans Thai (body) — **still subject to licence verification in `Docs/RESEARCH.md` before shipping**.
- Phone navigation: 5 tabs (Home · Plan · Library · Challenges · Coach); Challenges groups Daily Quests, Leaderboard, Rep Battle; Profile via avatar.
- Landing hero uses cinematic photography of fictional everyday people (generated/licensed assets only after rights check).
- Prompt package covers the 10 requested screens only; no Onboarding/Nutrition/Games-hub prompts for now.
- Colour contrast values remain estimates until verified in `Docs/UX_SPEC.md`.

## Owner decisions (2026-11-26)
- **Brand name: FitDuel** (was "Fitness AI"). Shown in the wordmark, page title, AI coach prompt and export file names. Browser storage keys keep the old `fitnessai.*` names so saved settings are not lost.
- **Workout Bingo and Endurance Survival rejected** ("เกมอื่นไม่เอา"). Their preview cards are removed; Rep Battle is the only game.
- **Tutorial videos:** link out to YouTube (no embed, no thumbnails loaded from Google) only for videos from credible organisations (NASM, ACE, Cleveland Clinic, Dana-Farber, PartnerMD, Ask Doctor Jo), each checked via YouTube oEmbed. A video that shows a close variant gets a "ท่าใกล้เคียง" label. Exercises with no credible, verified video show no video card. List: `web/src/mock/exercise-videos.ts`, research: `Docs/RESEARCH.md` R-05.

## Proposed — approval required
- Any extra features not explicitly included in the product brief.

## Technical candidates — not frozen
- Next.js + TypeScript, Tailwind CSS, Supabase, Gemini server-side, MediaPipe Pose Landmarker in final phase.
- Three.js only for a justified 3D interaction.
- RepDB exercise dataset subject to exact license/attribution verification.

## Approved by owner — Stage 1 build (2026-11-22)
- Stage 1 prototype plan approved and built in `web/` (Next.js 16.4.6, React 19.3, Tailwind 4.3, mock data only).
- Owner: stop anchoring to generated reference images; design freely for world-class polish. Reference images are inspiration only.
- Git initialised locally (`main`); no remote yet.

## Approved by owner — exercise visuals (2026-11-22)
- Hybrid exercise art: motion from flow-exercise-dataset SVG frames (CC0, AI-generated) recoloured to theme tokens + our own primary/secondary muscle body-map highlight. Our parametric SVG figures remain the fallback where no suitable Flow frames exist (bodyweight squat, forearm plank, dumbbell floor press).
- Condition: every Flow animation must be reviewed for correct form by a qualified person before production; attribution kept in `web/public/art/flow/NOTICE.md`.

## Approved by owner — cinematic v2 (2026-11-23)
- Quality bar: cinematic, world-class; references and rules recorded in `CLAUDE.md` and `Docs/VISUAL_DIRECTION.md` §16.
- Default theme recoloured to "Molten Obsidian" (owner disliked navy + lime). Theme name "Obsidian Performance" unchanged. **Owner approved the new palette 2026-11-23.**
- Add scroll animation using Motion + Lenis (MIT), reduced-motion safe.
- Exercises: show only those with animation frames in flow-exercise-dataset; bodyweight squat, forearm plank and dumbbell floor press removed; parametric SVG figures and the comparison page retired.

## Planned for camera phase (owner request 2026-11-22, not started)
- Research task R-01 in `Docs/RESEARCH.md`: >3 GitHub repos, exercise-specific trained models, compare accuracy/speed/web/license, test on Push-up, Squat, Plank, Bicep Curl, select one with results.

## Stage 2 — approved with owner changes (2026-11-23)
- Scope is a **demo**, not a commercial launch.
- **Gemini free tier.** Consequence: no personal/health data is ever sent to Gemini; users are told messages may be reviewed by Google; paid tier required before any real launch.
- **Age 13+** for the app. Because Gemini's terms require 18+, the AI coach is locked (server-enforced) for 13–17. Re-confirmed 2026-11-24: owner asked about opening the chat to 13+, was shown the Gemini terms conflict, and chose to keep the coach 18+.
- **AI coach daily cap = 100 questions per user (owner, 2026-11-24)**, raised from 30. Kept (not removed) because all users share one free-tier Gemini quota; configurable via `AI_DAILY_REQUEST_CAP`.
- **Gender + editable age (owner, 2026-11-24):** optional gender (ชาย/หญิง/ไม่ระบุ) at onboarding and in Settings; it does not affect the plan and is never sent to the AI. Age stays self-declared and is **freely editable** in Settings (13–100); the 18+ coach gate follows the saved age (owner accepted that users can change it).
- **Exercise library = 40 Flow moves (owner, 2026-11-24)**, up from 12: 28 added so every equipment choice (bands, kettlebell, barbell, gym machines, pull-up bar) has moves; all still `pending` form/content review. Plan engine v2 picks per slot by equipment, experience level and limitations (original move first). Not the full 1,324-move dataset: unreviewed AI-generated frames and English-only data are not suitable for beginners at scale.
- **Camera counting (owner approved stage A + B, 2026-11-24):** MediaPipe Pose Landmarker lite (Apache-2.0), on-device only, self-hosted (no CDN); camera starts only after an explicit tap; no frames uploaded or stored — only the rep count; tap counting always available; beta in Rep Battle for squat, push-up and curl (glute bridge tap-only). Camera scores stay `self-reported` (client-side counts can't be verified by the server).
- Free hosting tiers for the demo (Vercel Hobby, Supabase free).
- Coach chat history stays in the browser only.

### Stage 2 docs
- Architecture `Docs/ARCHITECTURE.md`, UX spec `Docs/UX_SPEC.md`, test plan `Docs/TEST_PLAN.md`.
- Stack: Next.js 16 + Supabase (Postgres/Auth/RLS, Google OAuth, region Singapore) + Gemini via server route + Vercel hosting.

## Pending owner decisions
- Approve visual prototype and design system.
- Approve final architecture and hosting after research and cost review.
- Before any public/commercial launch: switch Gemini to the paid tier, pick paid hosting plans, legal review of PDPA consent.
