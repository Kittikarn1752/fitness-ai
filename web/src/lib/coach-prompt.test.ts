import { describe, expect, it } from "vitest";
import { buildContents, coachRequestSchema, systemInstruction, type CoachContext } from "./coach-prompt";

const ctx: CoachContext = { goal: "build", equipment: ["dumbbells", "mat"], planExercises: ["Goblet Squat", "Dead Bug"] };
const req = (over: Partial<Parameters<typeof coachRequestSchema.parse>[0]> = {}) =>
  coachRequestSchema.parse({ message: "How long should I rest?", locale: "th", share: { goal: true, equipment: true, plan: true }, ...over });

describe("coach prompt (free tier: no personal data)", () => {
  it("includes only the generic context the user shared", () => {
    const text = JSON.stringify(buildContents(req(), ctx));
    expect(text).toContain("build muscle");
    expect(text).toContain("dumbbells");
    expect(text).toContain("Goblet Squat");
  });
  it("respects each sharing toggle", () => {
    const text = JSON.stringify(buildContents(req({ share: { goal: false, equipment: false, plan: false } }), ctx));
    expect(text).not.toContain("build muscle");
    expect(text).not.toContain("dumbbells");
    expect(text).not.toContain("Goblet Squat");
  });
  it("cannot carry personal fields even if a caller tries to smuggle them in", () => {
    const sneaky = { ...ctx, name: "Ploy", age: 16, weightKg: 56, limitations: ["knee"], limitationsNote: "torn ACL" } as unknown as CoachContext;
    const text = JSON.stringify(buildContents(req(), sneaky));
    for (const bad of ["Ploy", "16", "56", "knee", "ACL"]) expect(text).not.toContain(bad);
  });
  it("validates input: empty, too long, too much history", () => {
    expect(coachRequestSchema.safeParse({ message: "  ", locale: "th", share: { goal: true, equipment: true, plan: true } }).success).toBe(false);
    expect(coachRequestSchema.safeParse({ message: "x".repeat(501), locale: "th", share: { goal: true, equipment: true, plan: true } }).success).toBe(false);
    const history = Array.from({ length: 7 }, () => ({ role: "user", text: "hi" }));
    expect(coachRequestSchema.safeParse({ message: "hi", locale: "th", history, share: { goal: true, equipment: true, plan: true } }).success).toBe(false);
  });
  it("system instruction carries the safety rules and the reply language", () => {
    const s = systemInstruction("th");
    expect(s).toContain("Thai");
    expect(s).toMatch(/Never diagnose/);
    expect(s).toMatch(/emergency medical help/);
    expect(s).toMatch(/extreme dieting/);
    expect(s).toMatch(/no Markdown/);
  });
});
