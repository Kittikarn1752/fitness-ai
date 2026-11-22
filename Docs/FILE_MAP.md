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
| `Docs/UX_SPEC.md` | Navigation, flows, responsive behavior | Design/UI work |
| `Docs/ARCHITECTURE.md` | Data flow, auth, security boundaries | Backend/architecture work |
| `Docs/RESEARCH.md` | Verified libraries, models, licenses, sources; R-01 camera-model research plan + preliminary findings | Dependency/asset/model work, camera phase |
| `Docs/TEST_PLAN.md` | Test matrix and results | Before/after implementation |
| `.claude/skills/design-prototype/SKILL.md` | Prototype workflow | Stage 1 only |
| `.claude/skills/repo-research/SKILL.md` | GitHub/dependency research | Research tasks |
| `.claude/skills/implementation/SKILL.md` | Feature implementation workflow | Approved implementation |
| `.claude/skills/pose-tracking/SKILL.md` | Camera pose tracking | Final camera phase only |
| `.claude/skills/release-github/SKILL.md` | Git checkpoints and publishing | Release/push tasks |

## Source code map
Not defined yet. Claude must inspect the actual repository and fill this section with exact paths. Do not invent directories before the scaffold exists.
