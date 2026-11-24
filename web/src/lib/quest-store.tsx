"use client";

/**
 * Daily quest & flame source.
 *  • real mode: server state (user's local day, server clock); walk/stretch toggles go to
 *    the server, the workout task ticks only from a completed workout session.
 *  • demo mode: local mock state (prefs.questDone + fixed demo streak).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Flame } from "./streak";
import { usePrefs } from "./prefs";
import { BEST_STREAK, flameState, MONTH_HISTORY, QUEST_TASKS, STREAK_DAYS, TIME_LEFT, TODAY } from "@/mock/quests";
import { getQuestState, setQuestTask, type QuestState } from "@/server/quest";

type QuestCtx = {
  done: string[];
  /** walk/stretch only; the workout task can't be ticked by hand in real mode */
  toggle: (id: string) => void;
  canToggle: (id: string) => boolean;
  flame: Flame;
  streak: number;
  best: number;
  /** seconds until the user's local midnight, at the time of the last fetch */
  secondsLeft: number;
  /** day-of-month → flame for this month (past days) */
  month: Record<number, Flame>;
  todayDom: number;
  real: boolean;
  /** real mode: the server state has not arrived yet (don't show it as "flame out") */
  loading: boolean;
  refresh: () => void;
};

const Ctx = createContext<QuestCtx | null>(null);

export function QuestProvider({ children }: { children: ReactNode }) {
  const { prefs, set, real, synced } = usePrefs();
  const useServer = real && prefs.signedIn && synced && prefs.onboarded;
  const [state, setState] = useState<QuestState | null>(null);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!useServer) return;
    let cancelled = false;
    getQuestState().then((r) => {
      if (!cancelled && r.ok) setState(r.data);
    });
    return () => {
      cancelled = true;
    };
  }, [useServer, version]);

  const toggleReal = useCallback(
    (id: string) => {
      if (id !== "walk" && id !== "stretch") return;
      const next = !(state?.tasks[id] ?? false);
      // optimistic, then the server's answer wins
      setState((s) => (s ? { ...s, tasks: { ...s.tasks, [id]: next } } : s));
      setQuestTask({ task: id, done: next }).then((r) => {
        if (r.ok) setState(r.data);
        else refresh();
      });
    },
    [state, refresh],
  );

  const value = useMemo<QuestCtx>(() => {
    if (!useServer) {
      const f = flameState(prefs.questDone);
      return {
        done: prefs.questDone,
        toggle: (id) => set({ questDone: prefs.questDone.includes(id) ? prefs.questDone.filter((x) => x !== id) : [...prefs.questDone, id] }),
        canToggle: () => true,
        flame: f,
        streak: f === "lit" ? STREAK_DAYS + 1 : STREAK_DAYS,
        best: BEST_STREAK,
        secondsLeft: TIME_LEFT.h * 3600 + TIME_LEFT.m * 60 + TIME_LEFT.s,
        month: MONTH_HISTORY,
        todayDom: TODAY,
        real: false,
        loading: false,
        refresh,
      };
    }
    const tasks = state?.tasks ?? { workout: false, walk: false, stretch: false };
    const month: Record<number, Flame> = {};
    for (const [d, v] of Object.entries(state?.month ?? {})) month[Number(d.slice(8, 10))] = v;
    return {
      done: QUEST_TASKS.map((q) => q.id).filter((id) => tasks[id as keyof typeof tasks]),
      toggle: toggleReal,
      canToggle: (id) => id === "walk" || id === "stretch",
      flame: state?.flame ?? "out",
      streak: state?.current ?? 0,
      best: state?.best ?? 0,
      secondsLeft: state?.secondsLeft ?? 0,
      month,
      todayDom: state ? Number(state.today.slice(8, 10)) : 1,
      real: true,
      loading: !state,
      refresh,
    };
  }, [useServer, prefs.questDone, set, state, toggleReal, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQuest() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useQuest must be used inside QuestProvider");
  return ctx;
}
