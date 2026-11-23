# Session Handoff

> Keep this file short (ideally under 100 lines). Update after each substantial session.

## Current milestone
**Stage 2 approved with owner changes (2026-11-23): demo scope, Gemini free tier (no personal data sent), app 13+ with AI coach 18+ only, free hosting, coach history browser-only.** **S1 code done (2026-11-23)** — Supabase clients, `proxy.ts`, OAuth callback/sign-out, `profiles` migration with RLS, Vitest. **Verified live 2026-11-23:** Supabase Cloud project `fitness-ai-demo` (ref detmsdekiqsfmjqzctxh, Singapore) with Google OAuth works; `web/.env.local` holds the public URL + publishable key (git-ignored). **S2 done + verified live (2026-11-23):** onboarding/settings persisted with consent + 13+ check. Next: slice S3 (exercise catalog in the database, library/detail read from it).

**Cinematic v2 (2026-11-23):** Molten Obsidian default palette, Motion + Lenis scroll storytelling landing, cinematic app polish, Flow-only exercise library (12 moves). Owner approved the Molten Obsidian palette (2026-11-23).

**Stage 1 clickable prototype built (2026-11-22) — awaiting owner design review/approval.** No production systems exist.

## Communication & design direction
- Reply to the owner in **Thai**. Docs and image prompts stay in English.
- Owner gave **design freedom**: reference images are loose inspiration only. Aim for world-class, competition-level polish (owner asked for the landing page to be redone at that level — done).

## Current state
- Git repo initialised on `main` (local only, **no remote, nothing pushed**). Commits: docs → slices 1–5 → slice 6 polish/docs.
- Prototype in `web/` (Next.js 16.4.6, React 19.3, Tailwind 4.3). Run: `npm --prefix web run dev` → http://localhost:3000. Details: `web/README.md`.
- Screens: landing, onboarding (7 steps), dashboard (+ first-login tour), weekly plan (edit/swap/regenerate), library (body-map filter), exercise detail, guided session (+ summary), quests & flame, leaderboard, games (Rep Battle playable; Bingo/Endurance as "not approved" previews), coach (sample chat), nutrition, settings.
- 3 themes via semantic tokens; TH default / EN; prefs persisted in localStorage (mock).
- Exercise art (hybrid, owner-approved): Flow dataset motion frames (CC0, `web/public/art/flow/`) tinted to theme + our muscle body-map overlay, via `components/visual.tsx`; our parametric SVG figures as fallback (squat, plank, floor press). Comparison page: `/library/compare`.
- Camera research task R-01 recorded in `Docs/RESEARCH.md` (deferred to final phase; preliminary findings only, nothing tested).

## Last verified checks (2026-11-22)
- `npx tsc --noEmit` ✅ · `npx eslint src` ✅ · `npx next build` ✅ (16 routes)
- Manual in built-in browser: sign-in → onboarding → dashboard; plan; library; exercise detail; session work→rest; quests; leaderboard; rep battle setup; coach; settings.
- Viewports checked: 1440×900, 768×1024 (Wellness), 375×812 (landing, home, session). Themes checked: Obsidian, Wellness, Neon.
- **Not tested:** automated unit/e2e tests (none written), screen-reader pass, full keyboard-only walkthrough of every screen, real devices/Safari, colour-contrast tooling, reduced-motion visual check. Session end-and-save → summary was checked manually.

## Known limitations / dev notes
- Append `?static` to any URL to skip Motion animations (used for screenshots when the browser pane is hidden — hidden panes throttle requestAnimationFrame).
- Design references + quality bar live in `CLAUDE.md` ("Design quality bar") and `Docs/VISUAL_DIRECTION.md` §16.
- Auth gate is UI-only (prototype). Real auth + RLS required later.
- Exercise text, cues, sets/reps are sample content pending credible-source verification; tutorial links/sources shown as "pending verification".
- Next 16 dev logs an "instant navigation validation" console error for client-gated `(app)` routes — dev-only insight, harmless for the prototype.
- Landing hero uses product illustration instead of photography (no licensed photo yet).

## Blockers / owner decisions
0. Flow animations need form review by a qualified person before production.
1. Review the prototype and approve or request design changes.
2. Approve/reject Workout Bingo and Endurance Survival (currently preview-only).
3. Whether to create a GitHub remote and push (needs explicit request + auth).

## Exact next action
Collect owner feedback on the prototype → apply revisions → on approval write `Docs/UX_SPEC.md` from the built tokens/screens, then Stage 2 (architecture, research, test plan).
