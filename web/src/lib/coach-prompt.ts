/**
 * Builds what is sent to Gemini (Docs/ARCHITECTURE.md §7, DECISIONS 2026-11-23).
 * Demo uses the Gemini FREE tier → content may be reviewed by Google, so this module
 * accepts ONLY generic context by construction: goal, equipment and this week's exercise
 * names. It has no parameters for name, age, body metrics or limitation notes.
 */
import { z } from "zod";

export const MAX_MESSAGE = 500;
export const MAX_HISTORY = 6;

export const coachRequestSchema = z.object({
  message: z.string().trim().min(1).max(MAX_MESSAGE),
  locale: z.enum(["th", "en"]),
  history: z
    .array(z.object({ role: z.enum(["user", "model"]), text: z.string().min(1).max(1500) }))
    .max(MAX_HISTORY)
    .default([]),
  share: z.object({ goal: z.boolean(), equipment: z.boolean(), plan: z.boolean() }),
});
export type CoachRequest = z.infer<typeof coachRequestSchema>;

/** The only user context the coach can ever see. */
export type CoachContext = {
  goal?: "lose" | "build" | "maintain";
  equipment?: string[];
  planExercises?: string[]; // exercise display names this week
};

export function systemInstruction(locale: "th" | "en"): string {
  return [
    "You are the friendly AI coach inside 'Fitness AI', a beginner-friendly fitness app.",
    `Always answer in ${locale === "th" ? "Thai" : "English"}, in short, plain sentences (under 120 words unless asked for more).`,
    "Write plain text only: no Markdown, no asterisks or # headings. For steps, use short lines starting with '• '.",
    "Give general fitness, exercise-technique, recovery and general-nutrition guidance for healthy adults.",
    "Never diagnose injuries or conditions, never prescribe treatment, medication or supplements, and never promise injury prevention or specific results.",
    "If the user mentions pain: tell them to stop the painful movement and to see a qualified professional if it is sharp, persistent or worsening.",
    "If the user mentions chest pain, fainting, severe shortness of breath or other urgent symptoms: tell them to stop and seek emergency medical help now.",
    "Refuse extreme dieting, very low-calorie targets, rapid weight-loss tricks, or disordered-eating behaviour; offer safe, balanced alternatives and suggest a registered dietitian when appropriate.",
    "Do not ask for or store personal details. If the user shares personal or health information, do not repeat it back.",
    "When you are unsure, say so. Prefer exercises from the user's plan when giving suggestions.",
  ].join("\n");
}

/** Context block appended to the user's first turn — generic facts only. */
export function contextBlock(ctx: CoachContext, share: CoachRequest["share"], locale: "th" | "en"): string {
  const lines: string[] = [];
  if (share.goal && ctx.goal) lines.push(`Goal: ${ { lose: "lose weight", build: "build muscle", maintain: "maintain fitness" }[ctx.goal] }`);
  if (share.equipment && ctx.equipment?.length) lines.push(`Equipment available: ${ctx.equipment.join(", ")}`);
  if (share.plan && ctx.planExercises?.length) lines.push(`Exercises in this week's plan: ${ctx.planExercises.slice(0, 15).join(", ")}`);
  if (!lines.length) return "";
  return `[App context${locale === "th" ? " (reply in Thai)" : ""}]\n${lines.join("\n")}`;
}

export function buildContents(req: CoachRequest, ctx: CoachContext) {
  const block = contextBlock(ctx, req.share, req.locale);
  const history = req.history.map((h) => ({ role: h.role, parts: [{ text: h.text }] }));
  const message = block ? `${block}\n\n[User question]\n${req.message}` : req.message;
  return [...history, { role: "user" as const, parts: [{ text: message }] }];
}
