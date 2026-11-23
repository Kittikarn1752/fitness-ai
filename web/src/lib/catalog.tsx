"use client";

/**
 * Exercise catalog source.
 *  • real mode (Supabase configured + signed in): read once from the database (RLS read-only)
 *  • demo mode: the bundled mock catalog
 * Screens migrate to this hook slice by slice (S3: library + detail).
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePrefs } from "./prefs";
import { EXERCISES, type Exercise } from "@/mock/exercises";
import { listExercises } from "@/server/exercises";

type Catalog = {
  list: Exercise[];
  byId: (id: string) => Exercise | undefined;
  status: "loading" | "ready" | "error";
  source: "database" | "demo";
  retry: () => void;
};

const CatalogContext = createContext<Catalog | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { prefs, real } = usePrefs();
  const useDb = real && prefs.signedIn;
  const [rows, setRows] = useState<Exercise[] | null>(null);
  const [status, setStatus] = useState<Catalog["status"]>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!useDb) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("loading");
    listExercises().then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setRows(res.data);
        setStatus("ready");
      } else setStatus("error");
    });
    return () => {
      cancelled = true;
    };
  }, [useDb, attempt]);

  const value = useMemo<Catalog>(() => {
    const list = useDb ? (rows ?? []) : EXERCISES;
    return {
      list,
      byId: (id) => list.find((e) => e.id === id),
      status: useDb ? status : "ready",
      source: useDb ? "database" : "demo",
      retry: () => setAttempt((a) => a + 1),
    };
  }, [useDb, rows, status]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside CatalogProvider");
  return ctx;
}
