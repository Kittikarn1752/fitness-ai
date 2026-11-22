# Visual references

Internal design references only — **not production assets.** Do not ship anything from this folder without a rights/provenance check (`CLAUDE.md` → Research and evidence).

## What goes here
- `exercise-sheet-reference.jpg` — the owner's supplied dumbbell exercise reference image.
- `workout-session-reference.mp4` — the owner's supplied session UX video (optional).
- Images generated from `Docs/REFERENCE_GENERATION_PROMPTS.md`.

## Naming generated images
`<PROMPT-ID>_<tool>_<n>.<ext>` — e.g. `D-M_gemini_1.png`, `EX-01_midjourney_2.png`.
Use the prompt ID from the prompt index so each image maps back to the exact prompt.

## Log (fill in as you add images)
| File | Prompt ID | Tool + model | Date | Keep? / notes |
|---|---|---|---|---|
| `ST-OBS.jpeg` | ST-OBS | not recorded | 2026-11-22 | **Keep.** Matches tokens. Garbled labels ("Specmetic", "Gobllet squatt"). |
| `ST-PW.jpeg` | ST-PW | not recorded | 2026-11-22 | **Keep.** Clean, on-direction. |
| `ST-NE.jpeg` | ST-NE | not recorded | 2026-11-22 | **Keep (partial).** Board rendered on a light background; equipment row shows only dumbbells — use ST-OBS icon set. Glow limited to LIVE: correct. |
| `CS-OBS.jpeg` | CS-OBS | not recorded | 2026-11-22 | **Keep.** State matrix usable; error helper text garbled. |
| `L-D.jpeg` | L-D | not recorded | 2026-11-22 | **Keep — landing desktop anchor.** Final Google button must follow Google's sign-in branding rules. |
| `L-M.jpeg` | L-M | not recorded | 2026-11-22 | **Keep — landing mobile anchor.** |
| `D-D.jpeg` | D-D | not recorded | 2026-11-22 | **Keep — dashboard desktop anchor.** Quest progress shows a continuous bar; prototype uses the segmented tally. Quick-action cards need icons (as in D-T). |
| `D-T.jpeg` | D-T | not recorded | 2026-11-22 | **Keep.** Quick actions with icons preferred. Week dots (4 filled) contradict label "3 of 4"; prototype fixes the data. |
| `Landing page.jpeg` | — (not from our prompts) | not recorded | 2026-11-22 | **Do not use as visual reference.** Generic template (mountain hero, indigo, "Free Trial") conflicts with the approved direction; only the desktop/tablet/mobile stacking idea is relevant. |

**Cross-image decision:** illustrations vary (detailed anatomical figure in D-D/D-T vs flat figure in ST cards). The prototype uses the single **flat vector** style from `VISUAL_DIRECTION.md` §8.
**Owner decision 2026-11-22:** no more reference images. Remaining screens are designed directly in the prototype, following the approved direction and these anchors.
