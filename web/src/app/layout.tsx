import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Thai, Kanit } from "next/font/google";
import { CatalogProvider } from "@/lib/catalog";
import { PlanProvider } from "@/lib/plan-store";
import { QuestProvider } from "@/lib/quest-store";
import { PREPAINT_SCRIPT, PrefsProvider } from "@/lib/prefs";
import "./globals.css";

// Font licences: Kanit and IBM Plex are distributed via Google Fonts (SIL OFL per
// Google Fonts listing) — verification is tracked in Docs/RESEARCH.md before production.
const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fitness AI — ต้นแบบ (Prototype)",
  description: "Beginner-friendly, Thai-first fitness coach — clickable design prototype with mock data.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08080a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      data-theme="obsidian"
      suppressHydrationWarning
      className={`${kanit.variable} ${plexThai.variable} ${plex.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          ข้ามไปเนื้อหาหลัก / Skip to content
        </a>
        <PrefsProvider>
          <CatalogProvider>
            <PlanProvider>
              <QuestProvider>{children}</QuestProvider>
            </PlanProvider>
          </CatalogProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
