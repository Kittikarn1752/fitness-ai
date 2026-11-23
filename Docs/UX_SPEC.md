# UX Spec — Fitness AI (from the approved Stage 1 prototype)

> Status: **APPROVED with owner changes 2026-11-23** (demo; 13+; Gemini free tier; coach history browser-only). The prototype in `web/` is the visual source of truth; this file records the rules so production can be built and tested against them. Visual tokens: `Docs/VISUAL_DIRECTION.md` §16 (Molten Obsidian, approved) + `web/src/app/globals.css`.

## 1. Principles
- One clear next action per screen; Thai first (TH default, EN switch, persisted).
- Cinematic but calm: scroll storytelling on the public landing; restrained motion inside the app; everything readable and usable under `prefers-reduced-motion`.
- Beginners first: plain language, no shaming, safety notes where they matter.

## 2. Routes and navigation
| Route | Access | Purpose |
|---|---|---|
| `/` | public | Cinematic landing (8 acts), Google sign-in |
| `/auth/callback` | public | OAuth return (no UI) |
| `/onboarding` | signed in | Age 13+ check, consent for sensitive data, 7 steps |
| `/home` | signed in | Next Move hero, quick actions, daily quest, week, next up, first-login tour |
| `/plan` | signed in | Week strip, day detail, edit (reorder/swap), regenerate with confirm, "why this plan" |
| `/library`, `/library/[id]` | signed in | Search + body-map/equipment/level filters; detail with motion / step-by-step, muscles, steps, mistakes, safety, variations, attribution |
| `/session` | signed in | Full-screen guided workout (no nav), summary |
| `/challenges` (+ `/leaderboard`, `/rep-battle`) | signed in | Quests & flame, leaderboard (opt-in), Rep Battle; Bingo/Endurance only as "not approved" previews until approved |
| `/coach` | signed in, **18+ only** | AI chat with context toggles, disclaimer, free-tier privacy notice; 13–17 see a friendly "available from 18" screen |
| `/nutrition` | signed in | General food ideas by goal |
| `/settings` | signed in | Theme, language, training, equipment, privacy, export, delete, tour replay, sign out |

Navigation: phone = bottom 5 tabs (Home · Plan · Library · Challenges · Coach), avatar → Settings; tablet (600–1023 px) = 72 px rail; desktop (≥1024 px) = 248 px sidebar; content max 1280 px. Session and onboarding are full-screen.

## 3. Key flows (acceptance-level)
1. **First visit → sign in → onboarding → plan:** landing CTA → Google → age check (13+; under 13 cannot continue) → consent for sensitive fields (skippable: "prefer not to say") → goal, basics (validated ranges), baseline, limitations (private), schedule (1–7, week start), target muscles (≥1), equipment (≥1) → plan generated → home with 3-step tour (shown once, replay in Settings).
2. **Daily workout:** home "Start workout" → session (set → done → rest ring with +20 s / skip / pause → next) → summary records only confirmed sets → workout quest task ticks → flame updates.
3. **Edit plan:** plan → edit → reorder/swap (alternatives respect equipment/limitations) → regenerate asks for confirmation.
4. **Coach (18+):** notice "messages may be reviewed by Google — don't type personal or health details" → user chooses generic context to share (goal, equipment, this week's plan; health notes are never sent) → asks → streamed answer with disclaimer; urgent-symptom phrasing triggers "seek medical help" guidance. History stays on the device.
5. **Privacy:** settings → export (JSON download) / delete (confirm dialog, irreversible copy).

## 4. States every screen must handle
Loading (skeletons, no layout shift), empty (one sentence + one action), error (plain language + retry), offline (read-only cached view where possible, clear banner), permission/auth expired (redirect to sign-in, keep the return path).

## 5. Session behaviour
- Elapsed timer runs during work and rest; pause stops both.
- Rest auto-advances at 0; +20 s extends; skip rest moves on; skip exercise moves to the next exercise.
- Refresh/back mid-session restores progress (server + local); leaving asks for confirmation; ending with 0 sets saves nothing.
- Keyboard: Space = primary action, P = pause; live region announces phase changes.

## 6. Flame rules shown to users
Lit = today's quest complete; At risk = not complete yet (countdown to local midnight); Out = missed → streak resets, start fresh tomorrow. Copy must stay encouraging, never punishing.

## 7. Accessibility (WCAG 2.2 AA target)
Text ≥ 4.5:1, focus ring always visible (`--focus`), keyboard paths for every control (segmented controls use arrow keys, dialogs trap focus, body map regions are buttons), text alternatives for exercise animations (steps list), no colour-only status, tap targets ≥ 44 px, Thai body text ≥ 16 px with line-height ≥ 1.6, reduced-motion fallbacks for every animation.

## 8. Content rules
- Exercises: only moves with Flow animation frames; each needs credible-source verified steps/cues and a qualified form review before `review_status = approved`; until then the UI shows "pending verification".
- Tutorial video links only after verification (never guessed URLs).
- Nutrition: general, non-extreme, no calorie prescriptions, disclaimer visible.
- AI answers: general guidance disclaimer on every coach screen.
