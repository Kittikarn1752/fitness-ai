---
name: release-github
description: Prepare safe Git checkpoints and publish the project to GitHub when explicitly requested or authorized.
---
# Release and GitHub Skill

1. Confirm user requested/authorized the push. If not, prepare a local checkpoint and ask.
2. Inspect `git status`, current branch, remotes, recent commits, and diff.
3. Never discard or overwrite unrelated user changes.
4. Scan staged files for `.env`, API keys, OAuth secrets, personal data, camera footage, database dumps, and other sensitive artifacts. Do not commit them.
5. Run relevant tests/build checks and report failures honestly.
6. Update `README`, `.env.example` (placeholders only), setup instructions, `Docs/FILE_MAP.md`, `Docs/DECISIONS.md`, and `Docs/SESSION_HANDOFF.md`.
7. Create a descriptive commit. Push only to the verified intended remote/branch.
8. Verify push result and report repository URL, branch, commit hash, and checks. If auth/remote is unavailable, explain the exact blocker and provide commands; do not claim success.
9. Keep the repository portable for another AI: no chat-only dependencies, clear setup, concise docs, and explicit next task.

If the context is nearly exhausted, prioritize safe documentation/checkpoint first; do not rush an untested or unsafe push.
