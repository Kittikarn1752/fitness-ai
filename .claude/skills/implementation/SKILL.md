---
name: implementation
description: Implement one owner-approved product slice safely, with minimal context loading, tests, and documentation.
---
# Implementation Skill

1. Read `CLAUDE.md`, `Docs/SESSION_HANDOFF.md`, `Docs/DECISIONS.md`, and only the relevant feature docs/files.
2. Confirm explicit approval and scope. If absent, stop and request it.
3. Inspect current code and Git status. Preserve unrelated edits.
4. Present exact files, plan, dependencies, risks, acceptance criteria, and tests; wait for approval for substantial changes.
5. Implement one vertical slice; avoid unrelated refactors and speculative features.
6. Validate inputs on server and client where appropriate. Enforce authorization at server/database boundaries.
7. Add loading, empty, error, offline, and permission-denied states where relevant.
8. Run formatter, linter, typecheck, and focused tests; report exact commands/results.
9. Update relevant docs, `Docs/FILE_MAP.md`, `Docs/DECISIONS.md`, and `Docs/SESSION_HANDOFF.md`.
10. Create a small Git checkpoint only after checking the diff and excluding secrets/private data.

Never claim completion based only on a successful compile. Never add a feature without approval.
