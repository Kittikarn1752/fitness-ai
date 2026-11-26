# File Map

This is the intended documentation map. Update the source-code section after the actual repository structure is inspected/created.

| Path | Purpose | When Claude should read it |
|---|---|---|
| `CLAUDE.md` | Always-on rules, workflow, safety, file map | Every session |
| `Docs/SESSION_HANDOFF.md` | Current status and exact next step | Every session |
| `Docs/DECISIONS.md` | Approved, proposed, rejected decisions | Every session |
| `Docs/PRODUCT_BRIEF.md` | Product requirements | Product/UX work |
| `Docs/VISUAL_DIRECTION.md` | Proposed visual identity, tokens, layout/motion/state rules | Design/UI work |
| `Docs/REFERENCE_GENERATION_PROMPTS.md` | Standalone image-generation prompts for screen and exercise references | Generating visual references |
| `Docs/references/` | Owner reference media + generated reference images (internal only) | Reviewing visual references |
| `Docs/UX_SPEC.md` | Routes, flows, states, a11y, content rules (Stage 2 proposal) | Design/UI work |
| `Docs/ARCHITECTURE.md` | Stack, auth, data model + RLS, plan engine, streak, Gemini route, privacy (Stage 2 proposal) | Backend/architecture work |
| `Docs/RESEARCH.md` | Verified libraries, models, licenses, sources; R-01 camera-model research plan + preliminary findings | Dependency/asset/model work, camera phase |
| `Docs/TEST_PLAN.md` | Test tooling, matrix (RLS, timezone streak, AI safety), results log | Before/after implementation |
| `.claude/skills/design-prototype/SKILL.md` | Prototype workflow | Stage 1 only |
| `.claude/skills/repo-research/SKILL.md` | GitHub/dependency research | Research tasks |
| `.claude/skills/implementation/SKILL.md` | Feature implementation workflow | Approved implementation |
| `.claude/skills/pose-tracking/SKILL.md` | Camera pose tracking | Final camera phase only |
| `.claude/skills/release-github/SKILL.md` | Git checkpoints and publishing | Release/push tasks |

## Source code map (Stage 1 prototype, 2026-11-22)
| Path | Purpose |
|---|---|
| `web/` | Next.js 16 prototype app (run: `npm --prefix web run dev`, see `web/README.md`) |
| `web/src/app/page.tsx` | Public landing / showcase |
| `web/src/app/onboarding/` | 7-step onboarding wizard |
| `web/src/app/session/` | Full-screen guided workout session + summary |
| `web/src/app/(app)/` | Signed-in screens: `home`, `plan`, `library`, `library/[id]`, `challenges` (+`leaderboard`, `rep-battle`), `coach`, `nutrition`, `settings`; `layout.tsx` = prototype gate + shell |
| `web/src/components/` | `ui` primitives, `art` (flame/ring/glyphs), `pose` (SVG figures), `bodymap`, `shell` (nav), `quest`, `signin`, `challenges-nav` |
| `web/src/lib/` | `prefs.tsx` (mock persisted state + pre-paint theme script), `i18n.ts` (TH/EN pairs) |
| `web/src/mock/` | Mock exercises, plan generator, quests/streak, profile constants; `exercise-videos.ts` verified YouTube tutorial links per exercise |
| `web/src/app/globals.css` | Semantic tokens for the 3 themes + cinematic utilities |
| `research/pose-bench/` | Camera-phase research bench (models/media git-ignored) |
| `.claude/launch.json` | Preview config (`prototype`, port 3000) |
| `web/src/proxy.ts` | Session refresh + server-side protection of private routes (no-op in demo mode) |
| `web/src/lib/supabase/` | `config` (env + protected paths), `client` (browser), `server` (RLS-bound server client) |
| `web/src/app/auth/` | `callback` (OAuth code exchange), `signout` |
| `web/vercel.json` | Vercel config: functions in `sin1` (Singapore) next to Supabase |
| `web/.env.example` | Env placeholders (real values only in `web/.env.local`, git-ignored) |
| `supabase/migrations/` | SQL migrations (apply via Supabase SQL Editor or CLI) |
| `supabase/tests/` | pgTAP RLS tests (need local Supabase) |
| `supabase/seed/exercises.sql` | Generated exercise catalog seed (`node web/scripts/gen-exercise-seed.mts`) |
| `web/src/server/` | Server actions (`profile.ts`, `exercises.ts`, `plan.ts`, `session.ts`, `quest.ts`, `battle.ts`, `account.ts` export/delete) — RLS-bound, zod-validated |
| `web/src/lib/plan-engine.ts` | Deterministic weekly plan engine + `weekInfo` (user timezone/week start) |
| `web/src/lib/plan-store.tsx` | Plan provider (server plan in real mode, demo week otherwise) |
| `web/src/lib/streak.ts` | Flame/streak rules, local date + midnight cutoff (pure, tested) |
| `web/src/lib/quest-store.tsx` | Quest/flame provider (server in real mode, mock in demo) |
| `web/src/app/api/coach/route.ts` | AI coach route: auth, 18+, daily cap, Gemini streaming (server only) |
| `web/src/lib/coach-prompt.ts` | Coach request schema + prompt builder (generic context only, tested) |
| `web/src/lib/pose/rep-rules.ts` | Camera rep-counting rules (pure, tested; also used by the R-01 bench) |
| `web/src/components/camera-counter.tsx` | Camera + MediaPipe hook and panel (privacy note, overlay, unclear state) |
| `web/src/lib/sound.ts` | Synthesized sound effects (Web Audio) + mute preference |
| `web/vendor/mediapipe/` | Vendored pose model + NOTICE; WASM copied by `web/scripts/copy-mediapipe.mjs` |
| `research/pose-bench/web/` | R-01 bench (localhost, launch config `pose-bench`) |
| `web/src/lib/battle.ts` | Rep Battle moves, durations, plausibility cap (tested) |
| `web/src/lib/catalog.tsx` | Exercise catalog provider (DB in real mode, mock in demo mode) |
| `Docs/DEPLOY_VERCEL.md` | Owner's Vercel deploy guide: env vars, Supabase redirect URLs, post-deploy checklist (Thai) |
| `Docs/SETUP_SUPABASE.md` | Owner's step-by-step Supabase Cloud + Google OAuth setup (Thai) |
