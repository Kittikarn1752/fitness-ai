# Session Handoff

> Keep this file short (ideally under 100 lines). Update after each substantial session.

## Current milestone
Stage 0 audit done → **visual direction + reference-prompt package APPROVED (2026-11-22).** Owner generates reference images next. Stage 1 prototype not started.

## Communication
Reply to the owner in **Thai**. Docs and image prompts stay in English.

## Current state (2026-11-22)
- Repository contains docs and skills only; no application code, no package manifest.
- Folder is **not a Git repository** yet. No `git init` without owner OK.
- Created `Docs/VISUAL_DIRECTION.md` (concept "Calm Power", 3-theme token table, type/spacing/grid, nav, motion, states, a11y, open decisions).
- Created `Docs/REFERENCE_GENERATION_PROMPTS.md` (~45 standalone image prompts: style tiles, component states, 10 screens × desktop/mobile (+tablet for Dashboard, Library, Session), Pure Wellness and Neon Energy variations, comparison board, 8 dumbbell exercise cards + master style sheet).
- No images generated (no approved image tool).

## Known gaps
- The dumbbell exercise reference image and the workout-session video are **not in the workspace**. Owner should save the image as `Docs/references/exercise-sheet-reference.jpg` (and the video alongside it if wanted).
- The owner's screen list excluded Onboarding, Nutrition and Games hub (all in the brief). Prompts for them are not written yet; add only on request.
- Font licences (Kanit, IBM Plex Sans Thai) and colour contrast are unverified estimates.

## Approved decisions
See `Docs/DECISIONS.md`.

## Blockers / owner decisions
1. Whether to `git init` and make the first checkpoint commit.
2. Approve/reject proposed games separately before development.

## Reference images
Owner stopped generating after 9 images (2026-11-22). Review notes are in `Docs/references/README.md`. Remaining screens get designed directly in the prototype.

## Stage 1 plan (proposed 2026-11-22, awaiting approval)
- Stack (npm view 2026-11-22): Next.js 16.4.6, React 19.3.1, Tailwind 4.3.5, lucide-react 1.77.0. TypeScript is whatever create-next-app pins (TS 7.0.2 is latest; verify compatibility). Fonts Kanit + IBM Plex Sans Thai via next/font. No backend; mock data in `src/mock/`.
- Slices: (1) git init, scaffold, tokens/3 themes, TH/EN, app shell, landing; (2) mock sign-in, onboarding, dashboard, plan; (3) library, exercise detail, original SVG pose system; (4) session timer/rest/+20s/skip/pause/summary; (5) quests/flame, leaderboard, games hub (Rep Battle + 2 "not approved" previews), coach, nutrition, settings; (6) responsive/a11y pass, docs, commit.
- Node v24.22.0, npm 11.19.1 and git 2.56 are available.

## Exact next action
Get owner approval of the Stage 1 plan (including `git init`), then build slice 1.

## Files changed in last session
- `Docs/VISUAL_DIRECTION.md` (new)
- `Docs/REFERENCE_GENERATION_PROMPTS.md` (new)
- `Docs/references/README.md` (new)
- `Docs/SESSION_HANDOFF.md`, `Docs/DECISIONS.md`, `Docs/FILE_MAP.md`
