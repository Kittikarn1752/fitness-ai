# FitDuel — web app

Next.js app for FitDuel. Project overview, features, security notes and credits: [`../README.md`](../README.md).

## Run
```bash
npm install
cp .env.example .env.local   # your own Supabase URL/key and Gemini key — never commit this file
npm run dev                   # http://localhost:3000 (predev copies the MediaPipe runtime into public/)
```
Checks: `npm test` · `npx tsc --noEmit` · `npm run lint` · `npm run build`.

## Structure
- `src/app/page.tsx` — public landing; `src/app/onboarding`, `src/app/session` — full-screen flows
- `src/app/(app)/*` — signed-in screens (the UI gate is convenience only; access is enforced by Supabase RLS)
- `src/app/api/coach` — server-side Gemini route (auth, 18+ check, daily cap)
- `src/server/` — server actions (plan, session, quest, battle, account)
- `src/lib/` — pure rules (plan engine, streak, battle, pose rep rules) with Vitest tests
- `src/components/` — UI primitives, shell, exercise visuals, camera counter
- `src/mock/` — bundled exercise content and tutorial video links (content pending professional review)
