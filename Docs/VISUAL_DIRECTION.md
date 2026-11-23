# Visual Direction — Fitness AI

> Status: **APPROVED by owner 2026-11-22** (logged in `Docs/DECISIONS.md`). Font licences and contrast values still need verification.
> Created: 2026-11-22. Companion file: `Docs/REFERENCE_GENERATION_PROMPTS.md`.
> Once approved, tokens and layout rules move into `Docs/UX_SPEC.md`, and this file stays as the design rationale.

## 0. Inputs and assumptions
- **Sources:** `Docs/PRODUCT_BRIEF.md`, `Docs/DECISIONS.md`, `ULTIMATE_PROMPT.md` (Round 2), `CLAUDE.md`.
- **Dumbbell exercise reference image:** not found in the workspace or the starter pack. The exercise prompts follow the concept the owner described: exercise name, start position, end position, highlighted muscles, and short exercise info. **Action:** save the image as `Docs/references/exercise-sheet-reference.jpg` so prompts and later sessions can use it.
- **Workout-session reference video:** not reviewed. The session screen follows the brief only.
- **Thai text in generated images:** most image models garble Thai script. The prompts use English UI text by default and include optional Thai strings. Real Thai typography will be judged in the coded prototype, not in generated references.
- **Fonts:** the fonts named below are candidates. All are believed to be SIL OFL via Google Fonts. Licences must be verified in `Docs/RESEARCH.md` before adoption.
- **Colours:** contrast ratios are hand-computed estimates. Re-verify them with a contrast checker before `UX_SPEC.md`.

---

## 1. Concept — "Calm Power"
A beginner should feel **"I know exactly what to do next, and I can do it."** The product looks like a premium sports brand but talks like a patient coach.

**Design principles**
1. **One next move per screen.** Each screen has one dominant action, and only that action gets the accent colour.
2. **Editorial confidence, not dashboard noise.** Big, sure typography and big numbers; few widgets with lots of breathing room. Every number answers a question the user actually has.
3. **Coach's logbook.** Progress shows as tally marks, segments and checkmarks, the way a coach logs sets. Avoid abstract donuts and decorative line charts.
4. **Show the body, not the bodybuilder.** Instructional illustrations with clearly highlighted muscles. Figures are ordinary, diverse and modestly dressed, never intimidating.
5. **Energy is earned.** Glow, motion and saturated colour appear only in live moments (a running timer, a lit flame, a Rep Battle countdown) and never on static cards.
6. **Thai-first legibility.** Layouts leave room for Thai stacked vowels and tone marks, which need taller line-heights and no letter-spacing. Thai is checked first, then English.

## 2. Signature elements (what makes it ours)
| Element | Description | Where |
|---|---|---|
| **Next Move card** | A hero card holding today's single action, with a large title, duration and equipment glyphs, and one accent button. | Dashboard, Plan, Landing |
| **Tally progress** | Segmented ticks (|||| ) for sessions in the week, sets in an exercise and tasks in a quest. Filled ticks use the accent; empty ticks are hairline outlines. | Dashboard, Session, Quests |
| **The Flame** | A custom flame glyph with 3 states: **Lit** (orange gradient, gentle flicker), **Ember / at risk** (dim orange, small, with a "quest not done yet" note), **Out** (grey outline and smoke wisp). The streak number sits beside it in tabular numerals. | Header, Dashboard, Quests |
| **Start → End pose pair** | Two-panel instructional figures with numbered badges (1 → 2), a motion arrow, and target muscles tinted in the theme's muscle colours. | Library, Detail, Session |
| **Body map** | A minimal front/back silhouette used as a muscle filter and as a "muscles worked" legend. | Library, Detail, Onboarding |
| **Rest ring** | A large countdown ring with a thick stroke, a tabular-numeral centre, and "+20s" and "Skip" as big thumb-reachable buttons. | Session |

## 3. Anti-patterns (explicitly avoid)
- Glassmorphism stacks, frosted blur everywhere, purple-to-blue "AI" gradients, rainbow mesh backgrounds.
- 3D blobs, floating orbs, holographic chrome, random particle effects.
- Meaningless sparklines, fake KPI tiles, donut charts with no question behind them.
- Robot, brain or sparkle icons for the AI coach.
- Stock-photo bodybuilders, shirtless hyper-muscular figures, sexualised poses, before/after body shaming.
- More than one accent-coloured element competing in a single viewport.
- Neon glow on static content; all-caps Thai (it doesn't exist); tracking or letter-spacing applied to Thai.
- Dense tables on mobile; tiny tap targets; meaning carried by colour alone.

---

## 4. Theme system (semantic tokens)
> **2026-11-23:** the Obsidian Performance column below is superseded by the "Molten Obsidian" palette in §16 (owner disliked the navy + lime colours).

All screens use semantic tokens only, never raw hex in components.

| Token | Obsidian Performance (default, dark) | Pure Wellness (light) | Neon Energy (dark) |
|---|---|---|---|
| `bg.canvas` | `#0B0F17` ink | `#F6F8F7` mist | `#0E0A1F` midnight violet |
| `bg.surface-1` | `#121826` | `#FFFFFF` | `#171230` |
| `bg.surface-2` | `#1A2233` | `#EEF3F2` | `#211A42` |
| `bg.surface-3` (raised/hover) | `#222C40` | `#E3ECEA` | `#2A2252` |
| `border.subtle` | `#2A3448` | `#DCE5E3` | `#2F2758` |
| `text.primary` | `#F4F1EA` warm white | `#12232B` | `#F5F3FF` |
| `text.secondary` | `#A9B0BE` | `#4A5D66` | `#B9B3D9` |
| `text.muted` | `#737C8E` (≈4.5:1) | `#5B6B73` (≈5.2:1) | `#8A83AE` (≈5.5:1) |
| `accent.primary` | `#C6F432` electric lime (≈15:1 on canvas) | `#0B7A7C` deep teal (white text ≈5.1:1) | `#4C8DFF` electric blue (≈6:1) |
| `accent.on` (text on accent) | `#0B0F17` | `#FFFFFF` | `#0E0A1F` |
| `accent.soft` (tint bg) | lime @ 12% | `#D6EFEE` | blue @ 16% |
| `accent.secondary` | — (none: restraint) | `#2F6BBF` calm blue | `#8B5CF6` violet |
| `accent.hot` (games only) | — | — | `#FF3EA5` magenta (Rep Battle live state only) |
| `flame.core → flame.tip` | `#FFB020 → #FF5A1F` | `#F59E0B → #E0651A` | `#FFB020 → #FF3EA5` |
| `muscle.primary` | `#FF6B4A` coral | `#E0573A` | `#FF5C8A` |
| `muscle.secondary` | `#FFB59E` | `#F4B29F` | `#FFA8C2` |
| `figure.body` (illustration) | `#3A4559` | `#C9D3D6` | `#3B3270` |
| `status.success` | `#3DDC97` | `#1F9D6B` | `#3DDC97` |
| `status.warning` | `#FFC542` | `#B7791F` | `#FFC542` |
| `status.danger` | `#FF5C5C` | `#D64545` | `#FF5C7A` |
| `focus.ring` | `#C6F432` | `#0B7A7C` | `#4C8DFF` |

**Theme personalities**
- **Obsidian Performance:** matte, editorial, night-training calm. The lime is a precision tool, used for maybe 3–5% of pixels.
- **Pure Wellness:** daylight, airy, clinic-clean but warm. Soft shadows instead of surface steps, teal for action, calm blue for information.
- **Neon Energy:** game-night arcade energy. Electric blue for action, violet for secondary. Glow is allowed **only** on live/active elements; static cards stay flat.

## 5. Typography
| Role | Candidate family | Weight | Desktop size/line | Mobile size/line |
|---|---|---|---|---|
| Display (hero, timers) | **Kanit** (Thai + Latin) | 600–700 | 56/64 (timer 120–160) | 40/48 (timer 88–112) |
| H1 | Kanit | 600 | 36/48 | 28/40 |
| H2 | Kanit | 600 | 28/40 | 22/34 |
| H3 / card title | Kanit | 500 | 22/32 | 18/28 |
| Body large | **IBM Plex Sans Thai** + IBM Plex Sans | 400 | 18/30 | 17/28 |
| Body | IBM Plex Sans Thai | 400 | 16/26 | 16/26 |
| Caption / meta | IBM Plex Sans Thai | 500 | 13/20 | 13/20 |
| Overline (Latin only) | IBM Plex Sans | 600, +8% tracking, caps | 12/16 | 12/16 |

Rules: Thai body text is never smaller than 16px and uses line-height ≥1.6. Timers, reps, scores and streaks use **tabular numerals** (verify `tnum` support; fall back to IBM Plex Sans tabular). Thai and English strings can differ by ±40% in length, so components must not depend on fixed text widths.
Alternatives to evaluate if Kanit feels too common: *Bai Jamjuree* (more technical) or *Anuphan* (softer).

## 6. Space, grid, shape, depth
- **Spacing scale (4px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- **Breakpoints:** phone 0–599 · tablet 600–1023 · desktop 1024–1439 · wide ≥1440.
- **Grid:** phone 4 col, 16px margins, 12px gutters · tablet 8 col, 24px margins/gutters · desktop 12 col, 32px margins, 24px gutters, content max 1280px.
- **Radii:** 8 (chips, inputs), 12 (buttons), 16 (cards), 24 (hero cards, bottom sheets), full pill (tags, segmented controls).
- **Depth:** dark themes use surface steps plus a 1px top-edge highlight (`rgba(255,255,255,0.04)`) and no drop shadows. Pure Wellness uses `0 1px 2px rgba(18,35,43,.06), 0 8px 24px rgba(18,35,43,.08)`.
- **Tap targets:** minimum 44×44px. Session controls are at least 56px tall.

## 7. Navigation (proposal)
| Device | Pattern |
|---|---|
| Phone | Bottom tab bar with 5 tabs: **Home · Plan · Library · Challenges · Coach**. The avatar at top right opens Profile & Settings. "Challenges" holds Daily Quests, Leaderboard and Rep Battle. During a session the tab bar hides and a full-screen focus mode takes over. |
| Tablet | Left navigation rail (72px, icons + short labels). Two-pane layouts where useful (list + detail). Session mode supports landscape on a floor stand. |
| Desktop | Left sidebar, 248px, collapsible to 72px. Top bar shows the flame/streak, language toggle (TH/EN) and avatar. Main content plus an optional right context column (320px). |

## 8. Iconography, illustration, imagery
- **Icons:** outline, 1.75px stroke, rounded caps, 24px grid; filled variant marks the active tab. The equipment set covers bodyweight, dumbbell, resistance band, bench, barbell, kettlebell, mat and machine.
- **Exercise illustrations:** flat vector figures with a neutral body tone (`figure.body`), simple, non-identifying faces, and modest athletic clothes. Primary muscles use `muscle.primary`, secondary muscles use `muscle.secondary`. Every exercise uses two panels (Start 1 → End 2), the same camera angle in both panels, a ghost trail or arrow for motion, and a floor line. The style must stay consistent across the whole library. Original art only, never traced from references.
- **Photography (landing only):** cinematic, natural-light images of fictional, everyday Thai adults (mixed ages and body types) training at home, in a condo gym or in a park at dusk. Warm practical light with cool shadows. No celebrities, no logos.
- **AI coach identity:** an abstract mark (a soft rounded square holding a small pulse/rep arc), not a robot, brain or sparkle.

## 9. Motion
- **Durations:** 120ms (micro), 200ms (state change), 320ms (screen/sheet). **Easing:** `cubic-bezier(.2,.8,.2,1)`; sheets use a gentle spring.
- **Signature motions:** a tally tick "snaps" when filled; the rest ring sweeps smoothly; the flame flickers subtly when lit; when the flame goes out it fades and a smoke wisp rises once.
- **`prefers-reduced-motion`:** no flicker, sweep or parallax. Opacity changes only, and the timer updates without animation. Skeleton loaders are static.

## 10. Interaction states (every interactive component)
| State | Treatment |
|---|---|
| Default | Token surface + `text.primary`. |
| Hover (pointer) | Surface steps up one level (`surface-3`). |
| Focus-visible | 2px `focus.ring` outline plus a 2px offset in `bg.canvas`, always visible on keyboard focus. |
| Pressed | Scale 0.98 and surface darkens one step (instant under reduced motion). |
| Selected | Accent border, `accent.soft` fill and a check icon, so meaning never relies on colour alone. |
| Disabled | 40% opacity, no hover, with an explanatory tooltip or helper text where useful. |
| Loading | Skeleton blocks in `surface-2`; buttons show an inline spinner and keep their width. |
| Error | `status.danger` icon + text + recovery action, plain-language and never blaming. |
| Empty | Small illustration, one sentence, one action (e.g. "No exercises match. Clear filters"). |

## 11. Component hierarchy
1. **L1 — Hero action:** Next Move card, Start/Done buttons, rest ring. One per view, and the only element in the accent colour.
2. **L2 — Primary content:** day cards, exercise cards, chat messages, quest card.
3. **L3 — Supporting info:** tags, meta rows, attribution, helper text in `text.secondary`.
4. **L4 — Chrome:** navigation, dividers, background in quiet tokens.

## 12. Screen direction summary
| Screen | Job of the screen | Hero (L1) | Key components |
|---|---|---|---|
| Landing | Show what the app does; get Google sign-in | "Continue with Google" | Cinematic hero, device mockups, 3-step how-it-works, feature rows, safety/privacy promise |
| Dashboard | "What do I do today?" | Next Move card → Start | Flame/streak, daily quest progress, weekly tally, quick actions |
| Workout Plan | Understand and adjust the week | Selected day → Start or Edit | Week strip of day cards, "Why this plan" panel, edit mode (drag/swap/regenerate with confirm) |
| Exercise Library | Find a movement | Search + body-map filter | Filter chips (muscle, equipment, difficulty), card grid with pose thumbnails, empty state |
| Exercise Detail | Learn to do it right | Start/End pose viewer → "Add to plan" | Muscle map, sets/reps/rest, steps, common mistakes, safety note, modifications, attribution, tutorial link marked "sample — pending verification" |
| Active Session | Do the workout without thinking | Done set / Rest ring | Elapsed timer, exercise X of N tally, set/rep target, +20s, Skip, Pause, Next up |
| AI Coach | Ask questions in context | Composer | Context chip ("using your plan & equipment"), suggestion chips, structured answer cards, disclaimer |
| Daily Quests | Keep the flame alive | Today's quest card | Flame state explainer, time-left-today, task checklist, month streak calendar |
| Leaderboard | Friendly competition | Your rank row → "Start Rep Battle" | Tabs (Rep Battle / Streak), exercise selector, ranks, "demo data" label, privacy note |
| Profile & Settings | Control the experience | Save/changes apply live | Language, theme picker (3 swatches), equipment editor, week start, limitations (private), privacy, replay tutorial |

**Not in the owner's requested prompt list, but in the brief:** Onboarding wizard, Nutrition guidance, Games hub. These can be added on request.

## 13. Microcopy samples (TH default / EN)
| Context | Thai | English |
|---|---|---|
| Primary start | เริ่มเลย | Start |
| Set done | เสร็จเซ็ตนี้ | Done set |
| Add rest | พักเพิ่ม +20 วิ | +20s rest |
| Skip rest | ข้ามการพัก | Skip rest |
| Next up | ท่าต่อไป | Next up |
| Flame lit | ไฟยังลุกอยู่! | Your flame is lit! |
| Flame at risk | ทำเควสวันนี้ให้ครบ เพื่อรักษาไฟ | Finish today's quest to keep your flame |
| Flame out | ไฟดับแล้ว เริ่มใหม่วันนี้ได้เลย | Your flame went out. Start fresh today |
| Coach disclaimer | คำแนะนำทั่วไป ไม่ใช่คำแนะนำทางการแพทย์ | General guidance, not medical advice |
| Sign in | ดำเนินการต่อด้วย Google | Continue with Google |

## 14. Accessibility baseline
WCAG 2.2 AA targets: text ≥4.5:1, large text and UI parts ≥3:1, visible focus everywhere, full keyboard path through the session controls, a text alternative for every pose illustration (the steps list), no colour-only status, captions or transcripts for any video, reduced-motion support, and touch targets ≥44px.

## 15. Design decisions (resolved 2026-11-22)
1. "Calm Power" direction — **approved**.
2. Kanit + IBM Plex Sans Thai — **approved**, pending licence verification.
3. 5-tab phone navigation with Challenges grouping — **approved**.
4. Landing hero uses cinematic photography — **approved**.
5. Onboarding, Nutrition and Games-hub prompts — **not added for now**.

---

## 16. Cinematic direction v2 (owner request, 2026-11-23)

### References (inspiration only — never copy)
- https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/ — studied 2026-11-23 (e.g. "Descent", "MONOLITH", "Aurora Glass"): huge editorial type, living/generative backgrounds, scroll as narrative (the environment changes as you scroll), tactile textures, HUD-style data panels.
- https://dribbble.com (search "fitness app dark") — dark charcoal/black canvases, dramatic monochrome imagery, warm orange accents, large numerals.

### Quality bar
- Every screen should feel like a film title sequence that is still easy to use: deep blacks, one warm key light, a faint cool rim light (teal/orange grade), film grain, big confident type, generous negative space.
- Motion tells the story: scroll reveals (fade + rise + de-blur), word-by-word headline reveals, pinned scroll storytelling, parallax depth, numbers that count up, light that intensifies with progress. Nothing loops aggressively; nothing blocks reading.
- `prefers-reduced-motion`: no smooth-scroll hijack, no parallax/scrub; content appears instantly; static frames for exercise loops.

### Tools (verified 2026-11-23, see RESEARCH.md R-03)
- **Motion** 14.14.0 (MIT) — React animations: in-view reveals, scroll-linked transforms, page transitions.
- **Lenis** 1.3.27 (MIT) — smooth scrolling on the public landing only (disabled for reduced motion).
- No Three.js / WebGL (CLAUDE.md); cinematic light is CSS (gradients, blur, blend, grain).

### "Molten Obsidian" — new default palette (Obsidian Performance theme)
Concept: black volcanic glass lit by molten light — ties directly to the daily flame.

| Token | Value | Note |
|---|---|---|
| `bg` | `#08080A` | near-black, neutral-warm |
| `surface-1 / 2 / 3` | `#111113` / `#18181B` / `#222226` | layered glass |
| `line` | `#2B2B30` | hairline |
| `fg` / `fg-2` / `fg-3` | `#F6F2EC` / `#ABA59D` / `#8A847C` | warm whites; fg-3 ≈5:1 on bg |
| `accent` | `#FF7A33` molten orange | ≈7:1 on bg; dark text on accent `#140A04` |
| accent gradient | `#FFC061 → #FF7A33 → #F0472B` | primary CTA, progress, flame |
| `accent-2` | `#8FD3FF` ice blue | cool counter-light, info only, sparingly |
| `muscle-1 / muscle-2` | `#FF4F2E` / `#FFB46B` | "heat map" muscles |
| `success / warning / danger` | `#5FE3A1` / `#FFD166` / `#FF5A6E` | |
| `focus` | `#FFC061` | always-visible ring |

Pure Wellness and Neon Energy keep their palettes (tokens unchanged).

### Exercise content rule
Only exercises that exist **with animation frames** in flow-exercise-dataset are shown (owner, 2026-11-23). Our parametric SVG figures are retired.
