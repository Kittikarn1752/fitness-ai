"use client";

/**
 * Prototype i18n: strings live next to the UI as (th, en) pairs so they are
 * easy to review and revise. Thai is the default locale.
 * Production plan: move to message catalogs (see Docs/UX_SPEC.md once written).
 */
import { usePrefs, type Locale } from "./prefs";

export type L = { th: string; en: string };

export type T = ((th: string, en: string) => string) & {
  l: (s: L) => string;
  locale: Locale;
  num: (n: number) => string;
};

export function useT(): T {
  const { prefs } = usePrefs();
  const locale = prefs.locale;
  return Object.assign((th: string, en: string) => (locale === "th" ? th : en), {
    l: (s: L) => (locale === "th" ? s.th : s.en),
    locale,
    num: (n: number) => n.toLocaleString(locale === "th" ? "th-TH" : "en-US"),
  });
}
