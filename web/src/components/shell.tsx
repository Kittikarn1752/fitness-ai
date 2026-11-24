"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, Library, MessageCircle, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { Flame, Wordmark } from "./art";
import { cx, Segmented } from "./ui";
import { useT } from "@/lib/i18n";
import { usePrefs, type Locale } from "@/lib/prefs";
import { useQuest } from "@/lib/quest-store";

export const NAV = [
  { href: "/home", icon: House, th: "หน้าหลัก", en: "Home" },
  { href: "/plan", icon: CalendarDays, th: "แผน", en: "Plan" },
  { href: "/library", icon: Library, th: "คลังท่า", en: "Library" },
  { href: "/challenges", icon: Trophy, th: "ชาเลนจ์", en: "Challenges" },
  { href: "/coach", icon: MessageCircle, th: "โค้ช", en: "Coach" },
] as const;

export function LangToggle({ size = "sm" }: { size?: "sm" | "md" }) {
  const { prefs, set } = usePrefs();
  return (
    <Segmented<Locale>
      size={size}
      label="ภาษา / Language"
      value={prefs.locale}
      onChange={(v) => set({ locale: v })}
      options={[
        { value: "th", label: "ไทย" },
        { value: "en", label: "EN" },
      ]}
    />
  );
}

export function Avatar({ size = 40 }: { size?: number }) {
  const { prefs } = usePrefs();
  const initial = (prefs.profile.displayName || "U").slice(0, 1).toUpperCase();
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-surface-3 font-display font-semibold text-fg ring-1 ring-line"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {initial}
    </span>
  );
}

export function StreakChip({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const quest = useQuest();
  const state = quest.flame;
  const days = quest.streak;
  return (
    <Link
      href="/challenges"
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface-1 px-3 text-sm font-medium hover:bg-surface-2"
      aria-label={t(`สตรีค ${days} วัน`, `${days}-day streak`)}
    >
      <Flame state={quest.loading ? "ember" : state} size={20} animate={!quest.loading} />
      <span className="tabular font-display text-base text-fg">{quest.loading ? "–" : days}</span>
      {!compact && <span className="hidden text-fg-2 lg:inline">{t("วันติดต่อกัน", "day streak")}</span>}
    </Link>
  );
}

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + "/");
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const path = usePathname();
  const { prefs } = usePrefs();

  return (
    <div className="relative isolate min-h-dvh sm:pl-[72px] lg:pl-[248px]">
      {/* ambient cinematic light behind every app screen */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 -z-10">
        <div className="spotlight absolute inset-0 opacity-60" />
        <div className="vignette absolute inset-0" />
      </div>
      {/* Desktop sidebar (≥1024) / tablet rail (600–1023) */}
      <nav
        aria-label={t("เมนูหลัก", "Main")}
        className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-line bg-surface-1/80 backdrop-blur-xl sm:flex lg:w-[248px]"
      >
        <div className="flex h-16 items-center justify-center lg:justify-start lg:px-6">
          <Link href="/home" aria-label="Fitness AI">
            <span className="lg:hidden">
              <span className="block size-3 rounded-full bg-accent" />
            </span>
            <span className="hidden lg:inline">
              <Wordmark />
            </span>
          </Link>
        </div>
        <ul className="mt-4 flex flex-1 flex-col gap-1 px-2 lg:px-3">
          {NAV.map(({ href, icon: Icon, th, en }) => {
            const on = isActive(path, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={cx(
                    "group relative flex flex-col items-center gap-1 rounded-[var(--radius-btn)] py-2.5 text-[11px] font-medium lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-[15px]",
                    on ? "bg-surface-2 text-fg" : "text-fg-2 hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  {on && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-accent shadow-[0_0_12px_var(--accent)]" />}
                  <Icon className="size-[22px]" strokeWidth={on ? 2.25 : 1.75} aria-hidden />
                  <span>{t(th, en)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/settings"
          className={cx(
            "m-2 flex items-center justify-center gap-3 rounded-[var(--radius-btn)] p-2 hover:bg-surface-2 lg:m-3 lg:justify-start",
            isActive(path, "/settings") && "bg-surface-2",
          )}
          aria-label={t("โปรไฟล์และการตั้งค่า", "Profile & settings")}
        >
          <Avatar size={36} />
          <span className="hidden min-w-0 lg:block">
            <span className="block truncate text-sm font-medium">{prefs.profile.displayName}</span>
            <span className="block text-xs text-fg-2">{t("โปรไฟล์และการตั้งค่า", "Profile & settings")}</span>
          </span>
        </Link>
      </nav>

      {/* Top bar */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
        <Link href="/home" className="sm:hidden" aria-label="Fitness AI">
          <Wordmark className="text-lg" />
        </Link>
        <span className="hidden sm:block" />
        <div className="flex items-center gap-2">
          <StreakChip />
          <span className="hidden sm:block">
            <LangToggle />
          </span>
          <Link href="/settings" className="rounded-full sm:hidden" aria-label={t("โปรไฟล์และการตั้งค่า", "Profile & settings")}>
            <Avatar size={36} />
          </Link>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-6 sm:px-6 sm:pb-12 lg:px-8">
        {children}
      </main>

      {/* Phone bottom tab bar */}
      <nav
        aria-label={t("เมนูหลัก", "Main")}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-1/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm sm:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map(({ href, icon: Icon, th, en }) => {
            const on = isActive(path, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={cx("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", on ? "text-fg" : "text-fg-2")}
                >
                  <Icon className={cx("size-6", on && "text-accent")} strokeWidth={on ? 2.25 : 1.75} aria-hidden />
                  {t(th, en)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
