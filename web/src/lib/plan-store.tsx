"use client";

/**
 * Weekly plan source.
 *  • real mode: the server plan (persisted per user per week, RLS-protected); while it
 *    loads, an identical client-side preview from the same deterministic engine is shown.
 *  • demo mode: the fixed demo week from `@/mock/plan`.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalog } from "./catalog";
import { generateWeek, weekInfo, type PlanDay } from "./plan-engine";
import { usePrefs } from "./prefs";
import { buildPlan } from "@/mock/plan";
import { getMyPlan, regeneratePlan, saveDay, type MyPlan } from "@/server/plan";

type PlanCtx = {
  days: PlanDay[];
  status: "loading" | "ready" | "error";
  saving: boolean;
  /** replace the exercise list of one day (manual edit) */
  writeDay: (dayId: string, exerciseIds: string[]) => Promise<boolean>;
  regenerate: () => Promise<boolean>;
  /** refetch from the server (e.g. after finishing a workout) */
  refresh: () => void;
};

const Ctx = createContext<PlanCtx | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const { prefs, set, real, synced } = usePrefs();
  const catalog = useCatalog();
  const useServer = real && prefs.signedIn && synced && prefs.onboarded;
  const [server, setServer] = useState<MyPlan | null>(null);
  const [status, setStatus] = useState<PlanCtx["status"]>("loading");
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const p = prefs.profile;
  const inputsKey = JSON.stringify([p.goal, p.experience, p.pushups, p.frequency, p.weekStart, p.equipment, p.limitations]);

  useEffect(() => {
    if (!useServer) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("loading");
    getMyPlan().then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setServer(res.data);
        setStatus("ready");
      } else setStatus("error");
    });
    return () => {
      cancelled = true;
    };
    // refetch when engine inputs change (settings) — the server rebuilds unedited plans
  }, [useServer, inputsKey, version]);

  // "today" is read on the client after mount (no Date() during prerender)
  const [todayDow, setTodayDow] = useState(-1);
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Bangkok";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayDow(weekInfo(new Date(), tz, p.weekStart).todayDow);
  }, [p.weekStart]);

  const preview = useMemo(
    () => generateWeek(p, catalog.list, todayDow),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [inputsKey, catalog.list, todayDow],
  );

  const writeDay = useCallback(
    async (dayId: string, exerciseIds: string[]) => {
      if (!useServer) {
        set({ planOrder: { ...prefs.planOrder, [dayId]: exerciseIds } });
        return true;
      }
      setSaving(true);
      const res = await saveDay({ dow: Number(dayId.slice(1)), exerciseIds });
      setSaving(false);
      if (res.ok) setServer(res.data);
      return res.ok;
    },
    [useServer, set, prefs.planOrder],
  );

  const regenerate = useCallback(async () => {
    if (!useServer) {
      set({ planOrder: {} });
      return true;
    }
    setSaving(true);
    const res = await regeneratePlan();
    setSaving(false);
    if (res.ok) setServer(res.data);
    return res.ok;
  }, [useServer, set]);

  const value = useMemo<PlanCtx>(() => {
    if (!useServer) return { days: buildPlan(prefs.profile, prefs.planOrder), status: "ready", saving, writeDay, regenerate, refresh };
    return { days: server?.days ?? preview, status, saving, writeDay, regenerate, refresh };
  }, [useServer, prefs.profile, prefs.planOrder, server, preview, status, saving, writeDay, regenerate, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlanStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePlanStore must be used inside PlanProvider");
  return ctx;
}
