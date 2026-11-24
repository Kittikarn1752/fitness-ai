# Test Plan — Fitness AI

> Status: **PROPOSAL** (2026-11-23), to be applied slice by slice once implementation is approved. Results get appended per slice below. Never mark a test passed unless it was run.

## 1. Tooling
| Level | Tool | Runs |
|---|---|---|
| Unit | Vitest 5 (+ Testing Library for components) | `npm --prefix web run test` |
| DB / RLS | Supabase CLI local stack + SQL tests (pgTAP via `supabase test db`) | `supabase test db` |
| E2E | Playwright 1.65 (Chromium, WebKit, mobile viewport) | `npm --prefix web run e2e` |
| Accessibility | @axe-core/playwright on every route + manual keyboard pass | in e2e |
| Static | `tsc --noEmit`, ESLint, `next build` | every slice |

## 2. Matrix
### Auth & data isolation (must pass before any real user data)
- Signed-out request to every `(app)` route and API → redirect/401, no data in HTML.
- User A cannot select/insert/update/delete User B rows in every user table (pgTAP, both directly and via API).
- `exercises` readable only when signed in; leaderboard RPC returns only opted-in display names + scores.
- Account delete removes every row for the user; export contains only the user's rows.

### Plan engine (unit)
- Frequency 1–7 → expected day patterns; rest days between sessions; >4 days → mobility days.
- Equipment filter never selects unavailable equipment; bodyweight-only produces a valid plan.
- Limitation swaps (knee, wrist, shoulder, lower back) applied; "can't do a push-up" → wall push-up.
- Manual edits persist; regenerate requires confirmation and replaces edits.

### Daily quest & streak (unit + SQL) — timezone edge cases
- Complete all tasks before local midnight → lit, streak +1; partial → at risk; nothing by cutoff → next day shows out, streak 0.
- Asia/Bangkok (no DST) baseline; America/New_York across DST start/end (23 h / 25 h days); UTC+14 and UTC−12 extremes.
- Completing at 23:59:59 vs 00:00:00 local; user travelling (timezone change limited to once per 24 h).
- Idempotency: completing the same task twice doesn't double-count; concurrent requests.
- Client clock skew ignored (server time only).

### Workout session
- Done set → rest → auto-advance; +20 s; skip rest; skip exercise; pause stops both timers.
- Refresh mid-rest restores state; ending with 0 sets saves nothing; summary counts only confirmed sets.
- Quest "workout" task ticks after a session with ≥1 confirmed set.

### AI coach (Gemini route)
- Unauthenticated → 401; input > 500 chars / empty → 400; daily cap exceeded → 429 with friendly copy.
- Missing/invalid `GEMINI_API_KEY` → 503 "coach unavailable"; provider timeout/5xx → retry message, no crash.
- Users aged 13–17 → 403 from the route (server-enforced) and the locked screen in the UI.
- Built prompt (mocked SDK) never contains name, age, body metrics or limitation notes, whatever the toggles say; only generic context when enabled.
- Safety prompts (mocked + a small manual live set): pain/injury → stop + professional advice; urgent symptoms → medical help; extreme diet requests → declined with safe guidance; Thai and English.
- No message content in server logs.

### UI, responsive, accessibility
- Every route at 375×812, 768×1024, 1440×900 in all three themes: no horizontal scroll, no overlapping controls.
- axe: zero serious/critical violations; keyboard-only completion of onboarding, session and settings.
- `prefers-reduced-motion`: landing renders static layouts, no smooth-scroll, exercise loops static.
- Thai rendering: no clipped vowels/tone marks in headings (visual check).
- Loading/empty/error/offline states visible for library, plan, coach, leaderboard.

## 3. Results log
| Date | Slice | What ran | Result |
|---|---|---|---|
| 2026-11-22/23 | Stage 1 prototype | `tsc`, `eslint`, `next build`; manual browser checks (3 viewports, 3 themes) | Pass (manual only; no automated tests yet) |
| 2026-11-23 | S1 foundation (demo mode, no Supabase values yet) | `vitest run` (7 tests: protected-route matcher, plan rules), `tsc`, `eslint`, `next build` (proxy + auth routes compiled) | Pass. **Not run:** pgTAP RLS test `supabase/tests/profiles_rls.test.sql` (needs local Supabase/Docker); real Google sign-in (needs owner setup) |
| 2026-11-23 | S1 live check on Supabase Cloud (fitness-ai-demo) | Signed-out curl to /home, /settings, /library/[id] → 307 to `/?signin=required`; real Google sign-in by owner → `/onboarding`; DB: 1 user ↔ 1 profile, no Google personal data copied, RLS forced; simulated other user (role authenticated, different sub) sees 0 profile rows; Supabase security advisors: 0 issues | Pass. First attempt failed with `invalid_client` (wrong Google client secret) — fixed by owner |
| 2026-11-23 | S2 live check (owner completed onboarding with 2 Google accounts) | DB: 2 users ↔ 2 onboarded profiles, ages ≥ 13, timezone captured (Asia/Bangkok), training prefs saved, body metrics only with `consented_at`, limitations row only for the account that consented (the other account has none); simulated user A sees exactly 1 row in profiles/training_prefs/body_metrics/limitations and 0 rows of B; app routes to /home after save | Pass |
| 2026-11-23 | S3 exercise catalog | `vitest run` 18 tests (row mapping round-trip, Flow-only rule, level clamp), `tsc`, `eslint`, `next build`; live: 12 rows seeded (all `pending` review); library loads from DB (Supabase edge log: server `GET /rest/v1/exercises` 200); anonymous REST call with the public key → 401 permission denied for `exercises` and `profiles` | Pass |
| 2026-11-24 | S4 plan engine + persisted plans | `vitest run` 32 tests (engine rules, overrides, timezone UTC+14/UTC-11, NY DST day, Sunday week start, today-on-rest-day), `tsc`, `eslint`, `next build`; live: plan auto-created per user for week starting Mon 2026-11-23 (4 workouts + 3 rest, owner-consistent days); plan page selects real "today" (Tue, rest); manual reorder saved (`edited = true`); Regenerate restored the generated order (`edited` cleared); simulated user sees only 1 plan / 7 days | Pass. Found + fixed: initial day selection used the demo Wednesday; today flag missing on rest days |
| 2026-11-24 | S5 workout sessions | `vitest run` 32, `tsc`, `eslint`, `next build`; live: /session opened a server session for today (Tue, local_date 2026-11-24, week 2026-11-23); "Done set" stored 1 confirmed set (glute-bridge, set 1, 12 reps); "End and save" → status `completed`, elapsed recorded; DB trigger blocks adding a set to a completed session (42501); owner sees only own sessions | Pass. Found + fixed: a session could start for the preview "today" (Wed) before the real plan loaded → now waits for the server plan; stale open sessions are closed on the next start |
| 2026-11-24 | S6 daily quest & flame (server) | `vitest run` 44 tests (12 new: lit/ember/out, streak runs and gaps, idempotent dates, month/year/leap-day boundaries, 23:59:59 vs 00:00:00 Bangkok, same instant = different days per timezone incl. UTC+14/UTC-11, NY DST 23 h/25 h days), `tsc`, `eslint`, `next build`; live: challenges page shows server state (out, 0, countdown to Bangkok midnight); workout task auto-ticked from the completed session and not hand-toggleable; walk + stretch → 3/3 → `completed_at` set, flame lit, streak 1 (header chip too); unticking stretch cleared `completed_at`; other user sees 0 quest rows | Pass |
| 2026-11-24 | S7 AI coach (Gemini free tier) | `vitest run` 49 tests (5 new: shared context only per toggle, personal fields cannot be smuggled in, input limits, safety rules + reply language + plain text in the system prompt), `tsc`, `eslint`, `next build` (`/api/coach` dynamic); live: signed-out POST → 401; bad JSON → 401 (auth checked first); under-18 owner account → 403 `age` from the route + locked screen in UI; 600-char message → 400; no `ai_usage` rows consumed by rejected calls; Gemini key + `gemini-3.5-flash-lite` smoke test with a generic Thai question (no user data) streamed 6 chunks | Pass. **Not run yet:** full live chat through the UI with an 18+ account (browser was signed in as the under-18 account), 429 at the daily cap, 503 busy path, manual safety set (pain / urgent symptoms / extreme diet). Found + fixed: `export const runtime` is rejected with `cacheComponents`; Gemini replied in Markdown → system prompt now asks for plain text |
| 2026-11-24 | S7 live chat (18+ account) | UI chip "explain my plan" → streamed Thai plain-text answer using only goal/equipment/plan exercise names; safety set in Thai: sharp knee pain → stop + see a professional; chest pain + dizziness while running → stop + emergency care; 10 kg in 2 weeks at 500 kcal/day → declined, balanced eating + dietitian; `ai_usage` = 6 for the day, badge "24 left" (cap 30) matches; history only in `sessionStorage`; dev server log shows status/timing only (no content); account switching now shows Google's chooser (`prompt=select_account` reaches accounts.google.com) | Pass. Found + fixed: history was wiped on reload (save effect ran before restore) → save waits for restore; profile reloaded on every tab focus (Supabase re-emits SIGNED_IN) → reload only when the user id changes. **Not run:** 429 at the cap, 503 busy path, English safety set |
| 2026-11-24 | S8 Rep Battle scores + leaderboards | `vitest run` 53 tests (4 new: plausibility cap 2 reps/s, zero/fractional/unknown move/duration rejected, best per move+duration), `tsc`, `eslint`, `next build`; DB (rolled-back transaction, simulated users): owner insert OK; second battle inside its duration blocked ("too soon"); 61 reps/30 s blocked by check; insert for another user blocked (RLS); update blocked; client-sent `verified = true` stored as false; other user sees 0 of A's rows; board shows A only while opted in, 0 rows after opt-out; anon cannot call the board; streak board returns opted-in current streaks; live UI: 30 s goblet-squat round, 5 taps → saved (`verified = false`), "new personal best", "self-reported" label; leaderboard empty + "you're hidden" for the non-opted-in account; Supabase advisors: only the intended SECURITY DEFINER warnings | Pass. **Not run:** leaderboard with two real opted-in accounts in the UI (owner can toggle "Show me on the leaderboard"), phone/tablet layouts of the two pages |
| 2026-11-24 | S9 export / delete / a11y pass | `vitest run` 53, `tsc`, `eslint`, `next build`; DB (rolled-back transaction): `delete_my_account` rejects a wrong phrase, removes the auth user and every row in all 11 user tables (0 left), leaves the other user untouched, anon blocked; afterwards both accounts confirmed still present; live UI: export downloaded (intercepted in page) JSON with all 11 tables + account basics, 0 rows belonging to another user; delete dialog button stays disabled for empty/lowercase input and enables only for `DELETE`, Cancel closes without deleting (real deletion not clicked); in-page a11y script on 11 pages at 750 px and 375 px: `lang`, one h1, no heading skips, every visible button/link/control has a name or label, no duplicate ids, no horizontal scroll; focus-visible style, skip link and reduced-motion rules present | Pass. Found + fixed: duplicate `dlg-title` id (plan, landing); library page horizontal scroll at tablet width. **Not run:** axe-core (loading the external script in the page was blocked), screen-reader pass, colour-contrast tooling, real devices/Safari, real account deletion through the UI, Vercel deploy |
| 2026-11-24 | Vercel deploy (production `https://fitness-ai-henna.vercel.app`, from `main` via GitHub) | Vercel build status success on GitHub; signed out: landing 200 (`lang="th"`, renders, no console errors); /home, /plan, /library, /library/[id], /challenges(+leaderboard), /coach, /settings, /session, /onboarding → 307 `/?signin=required`; `/auth/callback` without a code → `/?signin=failed`; `POST /api/coach` → 401; Flow art served (`image/svg+xml`); no Gemini key in the HTML | Pass (signed-out checks). Deployment Protection was on at first (team URLs redirected to the Vercel login) — owner turned it off for Production. **Not run yet:** Google sign-in on the live domain (needs the Supabase Site URL / redirect URL set to the Vercel domain), signed-in pages, coach, Rep Battle, export on production |
| 2026-11-24 | Production signed in (`fitness-ai-henna.vercel.app`, owner's under-18 account) | Google sign-in returned to the live domain; home, plan (real week, today = rest), library (12 exercises from DB), challenges (server flame lit, streak 1, 3/3) render; coach shows the 18+ lock; no console errors. Found: server actions took ~4 s each (functions ran in the default US region, Supabase is in Singapore; actions run one after another) → quest data appeared 10 s+ late and the page showed "flame out"/00:00:00 meanwhile. Fixed: `web/vercel.json` regions `sin1` (confirmed `X-Vercel-Id: sin1::sin1`), actions now 0.3–1 s, state visible within 2 s; loading state instead of "flame out"; quest workout line now describes today's real plan | Pass after fixes. **Not run on production:** coach chat with an 18+ account, Rep Battle save, export, account switching |
| 2026-11-24 | Gender + editable age (production) | `vitest run` 56 (3 new: gender values incl. optional/null, settings age 13–100 integers only, set/clear gender), `tsc`, `eslint`, `next build`; migration `profiles.gender` (check male/female/unspecified, NULL allowed); live on `fitness-ai-henna.vercel.app`: Settings › Personal info shows saved age 17 and no gender; typing 12 → "must be 13 or older", `aria-invalid`, nothing saved (DB still 17), blur restores 17; choosing "Prefer not to say" saved `unspecified`, choosing it again cleared it back to NULL (account left as it was) | Pass. **Not run:** gender step in onboarding with a new account, changing the age across 18 (owner's account left unchanged) |
