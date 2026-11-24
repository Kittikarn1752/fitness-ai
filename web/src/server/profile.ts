"use server";

import { onboardingSchema, settingsSchema, type OnboardingInput, type SettingsInput } from "@/lib/profile-schema";
import { supabaseServer } from "@/lib/supabase/server";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

async function requireUser() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("unauthenticated");
  return { sb, uid: data.user.id };
}

export type ServerProfile = {
  displayName: string | null;
  locale: "th" | "en";
  theme: "obsidian" | "wellness" | "neon";
  age: number | null;
  gender: "male" | "female" | "unspecified" | null;
  goal: "lose" | "build" | "maintain" | null;
  experience: "new" | "some" | "regular" | null;
  pushups: "0" | "1-5" | "6-15" | "16+" | "unsure" | null;
  frequency: number | null;
  weekStart: "mon" | "sun";
  showOnLeaderboard: boolean;
  onboarded: boolean;
  heightCm: number | null;
  weightKg: number | null;
  limitations: string[];
  limitationsNote: string;
  equipment: string[];
  muscles: string[];
};

/** Reads the signed-in user's own rows (RLS guarantees nobody else's). */
export async function loadMyProfile(): Promise<Result<ServerProfile>> {
  try {
    const { sb } = await requireUser();
    const [p, b, l, t] = await Promise.all([
      sb.from("profiles").select("*").maybeSingle(),
      sb.from("body_metrics").select("height_cm, weight_kg").maybeSingle(),
      sb.from("limitations").select("codes, note").maybeSingle(),
      sb.from("training_prefs").select("equipment, target_muscles").maybeSingle(),
    ]);
    if (p.error) return { ok: false, error: p.error.message };
    const r = p.data;
    return {
      ok: true,
      data: {
        displayName: r?.display_name ?? null,
        locale: r?.locale ?? "th",
        theme: r?.theme ?? "obsidian",
        age: r?.age ?? null,
        gender: r?.gender ?? null,
        goal: r?.goal ?? null,
        experience: r?.experience ?? null,
        pushups: r?.pushup_baseline ?? null,
        frequency: r?.frequency ?? null,
        weekStart: r?.week_start ?? "mon",
        showOnLeaderboard: r?.show_on_leaderboard ?? false,
        onboarded: !!r?.onboarded_at,
        heightCm: b.data?.height_cm ?? null,
        weightKg: b.data?.weight_kg == null ? null : Number(b.data.weight_kg),
        limitations: l.data?.codes ?? [],
        limitationsNote: l.data?.note ?? "",
        equipment: t.data?.equipment ?? [],
        muscles: t.data?.target_muscles ?? [],
      },
    };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Saves onboarding. Validated again here — the browser is never trusted. */
export async function saveOnboarding(input: OnboardingInput): Promise<Result> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid" };
  const v = parsed.data;
  try {
    const { sb, uid } = await requireUser();
    const now = new Date().toISOString();
    const p = await sb.from("profiles").upsert({
      user_id: uid,
      display_name: v.displayName,
      age: v.age,
      gender: v.gender,
      goal: v.goal,
      experience: v.experience,
      pushup_baseline: v.pushups,
      frequency: v.frequency,
      week_start: v.weekStart,
      timezone: v.timezone,
      onboarded_at: now,
    });
    if (p.error) return { ok: false, error: p.error.message };

    const t = await sb.from("training_prefs").upsert({ user_id: uid, equipment: v.equipment, target_muscles: v.muscles });
    if (t.error) return { ok: false, error: t.error.message };

    // health-related rows: stored only with consent; removed when consent is not given
    const b = v.bodyConsent
      ? await sb.from("body_metrics").upsert({ user_id: uid, height_cm: v.heightCm, weight_kg: v.weightKg, consented_at: now })
      : await sb.from("body_metrics").delete().eq("user_id", uid);
    if (b.error) return { ok: false, error: b.error.message };

    const l = v.healthConsent
      ? await sb.from("limitations").upsert({ user_id: uid, codes: v.limitations, note: v.limitationsNote || null, consented_at: now })
      : await sb.from("limitations").delete().eq("user_id", uid);
    if (l.error) return { ok: false, error: l.error.message };

    return { ok: true, data: null };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Partial settings updates from the Settings screen. */
export async function saveSettings(input: SettingsInput): Promise<Result> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid" };
  const v = parsed.data;
  try {
    const { sb, uid } = await requireUser();
    const prof: Record<string, unknown> = {};
    if (v.displayName !== undefined) prof.display_name = v.displayName;
    if (v.age !== undefined) prof.age = v.age;
    if (v.gender !== undefined) prof.gender = v.gender;
    if (v.locale) prof.locale = v.locale;
    if (v.theme) prof.theme = v.theme;
    if (v.goal) prof.goal = v.goal;
    if (v.frequency) prof.frequency = v.frequency;
    if (v.weekStart) prof.week_start = v.weekStart;
    if (v.showOnLeaderboard !== undefined) prof.show_on_leaderboard = v.showOnLeaderboard;
    if (Object.keys(prof).length) {
      const r = await sb.from("profiles").update(prof).eq("user_id", uid);
      if (r.error) return { ok: false, error: r.error.message };
    }
    if (v.equipment) {
      const r = await sb.from("training_prefs").update({ equipment: v.equipment }).eq("user_id", uid);
      if (r.error) return { ok: false, error: r.error.message };
    }
    if (v.limitations) {
      // only updates an existing consented row; never creates health data without consent
      const r = await sb.from("limitations").update({ codes: v.limitations }).eq("user_id", uid);
      if (r.error) return { ok: false, error: r.error.message };
    }
    return { ok: true, data: null };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
