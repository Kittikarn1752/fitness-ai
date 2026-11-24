import { describe, expect, it } from "vitest";
import { onboardingSchema, settingsSchema, type OnboardingInput } from "./profile-schema";

const valid: OnboardingInput = {
  displayName: "Ploy",
  age: 28,
  goal: "build",
  experience: "new",
  pushups: "1-5",
  frequency: 4,
  weekStart: "mon",
  timezone: "Asia/Bangkok",
  muscles: ["legs"],
  equipment: ["bodyweight"],
  bodyConsent: true,
  heightCm: 162,
  weightKg: 56,
  healthConsent: true,
  limitations: ["knee"],
  limitationsNote: "",
};

describe("onboarding validation (server-side source of truth)", () => {
  it("accepts a complete, consented profile", () => expect(onboardingSchema.safeParse(valid).success).toBe(true));
  it("rejects under-13", () => expect(onboardingSchema.safeParse({ ...valid, age: 12 }).success).toBe(false));
  it("accepts 13 exactly", () => expect(onboardingSchema.safeParse({ ...valid, age: 13 }).success).toBe(true));
  it("rejects body data without consent", () => expect(onboardingSchema.safeParse({ ...valid, bodyConsent: false }).success).toBe(false));
  it("allows skipping body data without consent", () =>
    expect(onboardingSchema.safeParse({ ...valid, bodyConsent: false, heightCm: null, weightKg: null }).success).toBe(true));
  it("rejects limitations without consent", () => expect(onboardingSchema.safeParse({ ...valid, healthConsent: false }).success).toBe(false));
  it("rejects unknown equipment and empty muscle choices", () => {
    expect(onboardingSchema.safeParse({ ...valid, equipment: ["rocket"] as never }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...valid, muscles: [] }).success).toBe(false);
  });
  it("rejects out-of-range height/weight", () => {
    expect(onboardingSchema.safeParse({ ...valid, heightCm: 90 }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...valid, weightKg: 400 }).success).toBe(false);
  });
});

describe("gender and editable age (owner 2026-11-24)", () => {
  it("gender is optional at onboarding and limited to three values", () => {
    expect(onboardingSchema.parse(valid).gender).toBeNull();
    for (const g of ["male", "female", "unspecified"] as const) expect(onboardingSchema.safeParse({ ...valid, gender: g }).success).toBe(true);
    expect(onboardingSchema.safeParse({ ...valid, gender: "robot" as never }).success).toBe(false);
  });
  it("settings can fix the age, but never below 13 or above 100", () => {
    expect(settingsSchema.safeParse({ age: 18 }).success).toBe(true);
    expect(settingsSchema.safeParse({ age: 12 }).success).toBe(false);
    expect(settingsSchema.safeParse({ age: 101 }).success).toBe(false);
    expect(settingsSchema.safeParse({ age: 17.5 }).success).toBe(false);
  });
  it("settings can set or clear gender", () => {
    expect(settingsSchema.safeParse({ gender: "female" }).success).toBe(true);
    expect(settingsSchema.safeParse({ gender: null }).success).toBe(true);
    expect(settingsSchema.safeParse({ gender: "x" }).success).toBe(false);
  });
});
