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
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured } from "./supabase/config";
import { supabaseBrowser } from "./supabase/client";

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

  // Real auth (when Supabase env is set): the session decides "signedIn", not local mock state.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const sb = supabaseBrowser();
    sb.auth.getSession().then(({ data }) => setPrefs((p) => ({ ...p, signedIn: !!data.session })));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setPrefs((p) => ({ ...p, signedIn: !!session })));
    return () => data.subscription.unsubscribe();
  }, []);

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
    () => ({ prefs, ready, set, setProfile, reset }),
    [prefs, ready, set, setProfile, reset],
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
