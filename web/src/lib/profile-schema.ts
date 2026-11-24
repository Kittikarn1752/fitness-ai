import { z } from "zod";

/** Validation shared by the onboarding UI and the server actions (server is the source of truth). */
export const MIN_AGE = 13;
export const COACH_MIN_AGE = 18; // Gemini API terms (Docs/RESEARCH.md R-04)

const EQUIPMENT = ["bodyweight", "dumbbells", "bands", "bench", "mat", "kettlebell", "barbell", "machine", "pullupbar"] as const;
const MUSCLES = ["chest", "back", "shoulders", "arms", "core", "glutes", "legs"] as const;
const LIMITS = ["knee", "lowerback", "shoulder", "wrist", "other"] as const;
export const GENDERS = ["male", "female", "unspecified"] as const;
export type Gender = (typeof GENDERS)[number];
const ageField = z.number().int().min(MIN_AGE, "under-13").max(100);

export const onboardingSchema = z
  .object({
    displayName: z.string().trim().min(1).max(20),
    age: ageField,
    gender: z.enum(GENDERS).nullable().default(null),
    goal: z.enum(["lose", "build", "maintain"]),
    experience: z.enum(["new", "some", "regular"]),
    pushups: z.enum(["0", "1-5", "6-15", "16+", "unsure"]),
    frequency: z.number().int().min(1).max(7),
    weekStart: z.enum(["mon", "sun"]),
    timezone: z.string().min(1).max(64),
    muscles: z.array(z.enum(MUSCLES)).min(1).max(7),
    equipment: z.array(z.enum(EQUIPMENT)).min(1).max(9),
    // health-related data: only accepted together with explicit consent
    bodyConsent: z.boolean(),
    heightCm: z.number().int().min(100).max(230).nullable(),
    weightKg: z.number().min(30).max(250).nullable(),
    healthConsent: z.boolean(),
    limitations: z.array(z.enum(LIMITS)).max(5),
    limitationsNote: z.string().max(160),
  })
  .refine((v) => v.bodyConsent || (v.heightCm === null && v.weightKg === null), { message: "body data needs consent" })
  .refine((v) => v.healthConsent || (v.limitations.length === 0 && v.limitationsNote === ""), { message: "health data needs consent" });

export type OnboardingInput = z.input<typeof onboardingSchema>;

export const settingsSchema = z.object({
  displayName: z.string().trim().min(1).max(20).optional(),
  // age is self-declared and editable (owner 2026-11-24); 13+ still enforced
  age: ageField.optional(),
  gender: z.enum(GENDERS).nullable().optional(),
  locale: z.enum(["th", "en"]).optional(),
  theme: z.enum(["obsidian", "wellness", "neon"]).optional(),
  goal: z.enum(["lose", "build", "maintain"]).optional(),
  frequency: z.number().int().min(1).max(7).optional(),
  weekStart: z.enum(["mon", "sun"]).optional(),
  showOnLeaderboard: z.boolean().optional(),
  equipment: z.array(z.enum(EQUIPMENT)).min(1).max(9).optional(),
  limitations: z.array(z.enum(LIMITS)).max(5).optional(),
});
export type SettingsInput = z.infer<typeof settingsSchema>;
