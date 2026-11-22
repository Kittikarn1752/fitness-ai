---
name: repo-research
description: Verify GitHub repositories, dependencies, AI models, exercise datasets, licenses, and external content before adoption.
---
# Repository Research Skill

For each candidate:
1. Find the canonical upstream repository and official documentation.
2. Check latest release/commit, maintenance signals, issues, supported platforms, and known limitations.
3. Inspect LICENSE and asset/model-specific terms. A code license does not automatically cover images, videos, model weights, or datasets.
4. Verify commercial use, attribution, redistribution, modification, and privacy restrictions.
5. Check package compatibility, browser support (including mobile Safari), bundle size, and performance.
6. Record source URL, date checked, evidence, license, intended use, limitations, and recommendation in `Docs/RESEARCH.md`.
7. Label each candidate `APPROVED`, `CONDITIONAL`, or `REJECTED`; do not install conditional/rejected assets into production.
8. If terms are ambiguous, do not use the asset; ask the owner or choose a clearly licensed alternative.

Never infer that “public on GitHub” means free for commercial use. Never invent star counts, maintenance status, or legal permission.
