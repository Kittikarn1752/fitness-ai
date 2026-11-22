# Product Brief — Fitness AI

## Product
A Thai-first, bilingual fitness web app for beginners, combining personalized workout planning, guided exercise sessions, motivation, educational nutrition suggestions, and (in a final phase) camera-assisted movement feedback.

## Audience and principles
- Primary audience: people new to structured exercise.
- Tone: encouraging, clear, non-judgmental, never intimidating.
- Priorities: safety, clarity, privacy, accessibility, consistency, and a polished responsive experience.

## Approved core scope from owner
- Public showcase while signed out; Google sign-in required for private app access.
- Onboarding/profile: goals (weight loss, muscle building, maintain fitness), baseline/experience, injury or movement limitations, age, height, weight, weekly frequency 1–7, first day of week, multiple target muscle groups, and equipment availability.
- Automatic personalized plan plus user-editable plan.
- Exercise illustrations/animations, explanations, source attribution, verified YouTube tutorials.
- Workout session timer, rest timer, +20s rest adjustment, skip/next, plan-aware flow.
- Gemini AI chat using owner's API key, server-side only.
- General nutrition suggestions.
- Equipment selection on first onboarding and editable later.
- Contextual tutorials: first-login walkthrough for core navigation, show once by default with replay; contextual help when entering less familiar menus.
- Daily quests, flame/streak, progress/history, leaderboard.
- Rep Battle: exercise/repetition competition within a time limit.
- Camera form tracking only as the final phase.
- Thai and English; Thai default. Three selectable themes.

## Proposed, not approved
- Workout Bingo.
- Endurance Survival.
Do not implement until the owner explicitly approves.

## First deliverable
High-fidelity clickable design prototype with mock data only. No production backend, real authentication, Gemini calls, or camera tracking.

## Key safety/privacy constraints
- Injury information is sensitive; collect minimally and protect with strict access controls.
- Do not diagnose or claim to prevent injury.
- General nutrition education only; no extreme dieting or medical prescriptions.
- Camera processing should be local by default; no raw video storage/upload by default.
- User data must be private and isolated server-side.
