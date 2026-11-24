"use client";

/**
 * PROTOTYPE-ONLY client state.
 * Everything here is mock data persisted to localStorage so the reviewer's
 * choices survive reloads. In production, profile/plan/quest data lives
 * server-side behind auth + RLS (see CLAUDE.md product invariants).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured } from "./supabase/config";
import { supabaseBrowser } from "./supabase/client";
import type { SettingsInput } from "./profile-schema";
import { loadMyProfile, saveSettings } from "@/server/profile";

export type ThemeId = "obsidian" | "wellness" | "neon";
export type Locale = "th" | "en";
export type Goal = "lose" | "build" | "maintain";
export type Experience = "new" | "some" | "regular";
export type WeekStart = "mon" | "sun";

export type Profile = {
  name: string;
  displayName: string;
  goal: Goal;
  age: number | null;
  gender: "male" | "female" | "unspecified" | null;
  heightCm: number | null;
  weightKg: number | null;
  experience: Experience;
  pushups: "0" | "1-5" | "6-15" | "16+" | "unsure";
  limitations: string[]; // ids from LIMITATIONS
  limitationsNote: string;
  frequency: number; // 1–7
  weekStart: WeekStart;
  muscles: string[];
  equipment: string[];
};

export type Prefs = {
  theme: ThemeId;
  locale: Locale;
  signedIn: boolean;
  onboarded: boolean;
  tourSeen: boolean;
  showOnLeaderboard: boolean;
  profile: Profile;
  questDone: string[]; // quest task ids completed "today" (mock day)
  planOrder: Record<string, string[]>; // dayId -> exercise ids (manual edits)
  completedSessions: number;
};

export const STORAGE_KEY = "fitnessai.prototype.v1";

export const DEFAULT_PROFILE: Profile = {
  name: "พลอย",
  displayName: "Ploy",
  goal: "build",
  age: 28,
  gender: null,
  heightCm: 162,
  weightKg: 56,
  experience: "new",
  pushups: "1-5",
  limitations: ["knee"],
  limitationsNote: "",
  frequency: 4,
  weekStart: "mon",
  muscles: ["legs", "glutes", "back", "core"],
  equipment: ["bodyweight", "dumbbells", "mat"],
};

export const DEFAULT_PREFS: Prefs = {
  theme: "obsidian",
  locale: "th",
  signedIn: false,
  onboarded: false,
  tourSeen: false,
  showOnLeaderboard: true,
  profile: DEFAULT_PROFILE,
  questDone: ["walk"],
  planOrder: {},
  completedSessions: 2,
};

type Ctx = {
  prefs: Prefs;
  ready: boolean;
  /** true when Supabase is configured (real auth + server-stored profile) */
  real: boolean;
  /** real mode: the server profile has been loaded into prefs */
  synced: boolean;
  set: (patch: Partial<Prefs>) => void;
  setProfile: (patch: Partial<Profile>) => void;
  reset: () => void;
};

const PrefsContext = createContext<Ctx | null>(null);

function load(): Prefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Fields that the Settings screen can change (used to detect unsaved changes). */
function settingsKey(p: Prefs) {
  const f = p.profile;
  return JSON.stringify([p.locale, p.theme, p.showOnLeaderboard, f.displayName, f.age, f.gender, f.goal, f.frequency, f.weekStart, f.equipment, f.limitations]);
}

function save(p: Prefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable (private mode) — prototype keeps working in memory */
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Load persisted prototype state after hydration (localStorage is client-only).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(load());
    setReady(true);
  }, []);

  // Real auth (when Supabase env is set): the session decides "signedIn", and the
  // server profile (RLS-protected) replaces the local mock profile.
  const real = isSupabaseConfigured();
  const [synced, setSynced] = useState(false);
  const lastSaved = useRef<string>("");

  useEffect(() => {
    if (!real) return;
    const sb = supabaseBrowser();
    const pull = async (signedIn: boolean) => {
      setPrefs((p) => ({ ...p, signedIn }));
      if (!signedIn) return setSynced(false);
      const res = await loadMyProfile();
      if (!res.ok) return setSynced(true);
      const d = res.data;
      setPrefs((p) => {
        const next: Prefs = {
          ...p,
          signedIn: true,
          onboarded: d.onboarded,
          theme: d.theme,
          locale: d.locale,
          showOnLeaderboard: d.showOnLeaderboard,
          profile: {
            ...p.profile,
            name: d.displayName ?? "",
            displayName: d.displayName ?? "",
            age: d.age,
            gender: d.gender,
            goal: d.goal ?? p.profile.goal,
            experience: d.experience ?? p.profile.experience,
            pushups: d.pushups ?? p.profile.pushups,
            frequency: d.frequency ?? p.profile.frequency,
            weekStart: d.weekStart,
            heightCm: d.heightCm,
            weightKg: d.weightKg,
            limitations: d.limitations,
            limitationsNote: d.limitationsNote,
            equipment: d.equipment.length ? d.equipment : p.profile.equipment,
            muscles: d.muscles.length ? d.muscles : p.profile.muscles,
          },
        };
        lastSaved.current = settingsKey(next);
        return next;
      });
      setSynced(true);
    };
    // Supabase re-emits SIGNED_IN when the tab regains focus — reload only when the user actually changes.
    let lastUser: string | null | undefined;
    const sync = (session: { user: { id: string } } | null) => {
      const uid = session?.user.id ?? null;
      if (uid === lastUser) return;
      lastUser = uid;
      void pull(!!uid);
    };
    sb.auth.getSession().then(({ data }) => sync(data.session));
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") sync(session);
    });
    return () => data.subscription.unsubscribe();
  }, [real]);

  // Real mode: persist settings changes (debounced). Onboarding saves itself via saveOnboarding().
  useEffect(() => {
    if (!real || !synced || !prefs.signedIn || !prefs.onboarded) return;
    const key = settingsKey(prefs);
    if (key === lastSaved.current) return;
    const id = window.setTimeout(async () => {
      const p = prefs.profile;
      const res = await saveSettings({
        displayName: p.displayName || undefined,
        age: p.age !== null && p.age >= 13 && p.age <= 100 ? p.age : undefined,
        gender: p.gender,
        locale: prefs.locale,
        theme: prefs.theme,
        goal: p.goal,
        frequency: p.frequency,
        weekStart: p.weekStart,
        showOnLeaderboard: prefs.showOnLeaderboard,
        equipment: p.equipment.length ? (p.equipment as SettingsInput["equipment"]) : undefined,
        limitations: p.limitations as SettingsInput["limitations"],
      });
      if (res.ok) lastSaved.current = key;
    }, 600);
    return () => window.clearTimeout(id);
  }, [prefs, real, synced]);

  useEffect(() => {
    if (!ready) return;
    save(prefs);
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.lang = prefs.locale;
  }, [prefs, ready]);

  const set = useCallback((patch: Partial<Prefs>) => {
    setPrefs((p) => ({ ...p, ...patch }));
  }, []);
  const setProfile = useCallback((patch: Partial<Profile>) => {
    setPrefs((p) => ({ ...p, profile: { ...p.profile, ...patch } }));
  }, []);
  const reset = useCallback(() => setPrefs(DEFAULT_PREFS), []);

  const value = useMemo(
    () => ({ prefs, ready, real, synced, set, setProfile, reset }),
    [prefs, ready, real, synced, set, setProfile, reset],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}

/** Inline script that applies theme + lang before first paint (avoids a flash). */
export const PREPAINT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}');var r=document.documentElement;r.dataset.theme=p.theme||'obsidian';r.lang=p.locale||'th';}catch(e){}})();`;
