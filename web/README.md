# Fitness AI — Stage 1 clickable prototype

Design prototype only. **All data is mock data** stored in this browser (`localStorage`). There is no real auth, database, Gemini call, camera, or real leaderboard.

## Run
```bash
cd web
npm install
npm run dev        # http://localhost:3000
```
Checks: `npx tsc --noEmit`, `npm run lint`, `npx next build`.

## Try it
1. `/` landing → "Continue with Google" → **Continue as demo user** (mock sign-in).
2. Onboarding (7 steps) → dashboard with a first-login tour.
3. Plan (edit/swap/regenerate), Library (body-map filter), exercise detail, Start workout (timer, rest +20s, skip, pause, summary).
4. Challenges (quests & flame, leaderboard, Rep Battle), Coach (sample chat), Food ideas, Settings (theme, language, equipment, privacy).
- Reset the prototype: Settings → Delete account (clears local mock data).

## Stack (checked 2026-11-22)
Next.js 16.4.6 · React 19.3 · Tailwind CSS 4.3 · TypeScript 5 · lucide-react 1.77.0 (ISC) · fonts Kanit + IBM Plex Sans Thai via `next/font` (licence verification pending in `Docs/RESEARCH.md`).

## Structure
- `src/app/page.tsx` — public landing
- `src/app/onboarding`, `src/app/session` — full-screen flows
- `src/app/(app)/*` — signed-in screens inside the responsive shell (prototype gate only — not a security boundary)
- `src/components/` — `ui` primitives, `art` (flame, rest ring, equipment glyphs), `pose` (parametric SVG exercise figures), `bodymap`, `shell`, `quest`, `signin`
- `src/lib/` — `prefs` (mock persisted state), `i18n` (inline TH/EN pairs)
- `src/mock/` — exercises, plan generator, quests, profile constants (sample content, pending source verification)
