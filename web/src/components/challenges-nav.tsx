"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui";
import { useT } from "@/lib/i18n";

export function ChallengesNav() {
  const t = useT();
  const path = usePathname();
  const tabs = [
    { href: "/challenges", th: "เควสและสตรีค", en: "Quests & streak" },
    { href: "/challenges/leaderboard", th: "กระดานผู้นำ", en: "Leaderboard" },
    { href: "/challenges/rep-battle", th: "เกม", en: "Games" },
  ];
  return (
    <nav aria-label={t("ชาเลนจ์", "Challenges")} className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="inline-flex gap-1 rounded-full border border-line bg-surface-1 p-1">
        {tabs.map((tab) => {
          const on = path === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "block whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  on ? "bg-accent text-on-accent" : "text-fg-2 hover:text-fg",
                )}
              >
                {t(tab.th, tab.en)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
