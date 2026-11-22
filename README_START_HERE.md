# Fitness AI — Claude Starter Pack

This pack is a planning and build-control system for a beginner-friendly, Thai-first fitness web app. It is **not the finished web app**. Start with the design prototype and approve the direction before implementation.

## Start here
1. Open the project folder in Claude Code (or Claude Desktop with filesystem access).
2. Read `CLAUDE.md`.
3. Paste the **Round 2 — Final Master Prompt** from `ULTIMATE_PROMPT.md`.
4. Provide the two supplied reference assets (exercise-sheet image and workout-session video) in the project workspace if Claude cannot see this chat's attachments.
5. Claude must produce a design prototype and stop for your approval. Do not let it build the full product yet.

## Pack map
- `CLAUDE.md` — concise operating rules and file map.
- `ULTIMATE_PROMPT.md` — Round 1 draft, Round 2 improved prompt, and approval gates.
- `Docs/PRODUCT_BRIEF.md` — agreed product scope and constraints.
- `Docs/DECISIONS.md` — decisions, pending approvals, and rejected ideas.
- `Docs/FILE_MAP.md` — where project knowledge belongs.
- `Docs/SESSION_HANDOFF.md` — compact handoff template for another AI.
- `.claude/skills/*/SKILL.md` — focused workflows; load only when relevant.

## Recommended first-stage deliverable
A responsive, clickable high-fidelity prototype with realistic sample data for: public showcase, onboarding, dashboard, workout plan, exercise detail, workout session/rest timer, quests/streak, AI chat, nutrition guidance, settings/theme/language, and games preview. This is a prototype only; use mock data and no real auth, database, camera tracking, or Gemini calls at this stage.

## Important
- Do not commit secrets. Never put Gemini API keys or OAuth secrets in browser code.
- GitHub push requires an authenticated remote and explicit user instruction/authorization. Do not claim a push succeeded unless verified.
- Do not invent exercise sources, YouTube URLs, licenses, model capabilities, or test results.
