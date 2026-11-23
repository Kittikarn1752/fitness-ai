"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LockKeyhole } from "lucide-react";
import { AppShell } from "@/components/shell";
import { ButtonLink } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

/**
 * PROTOTYPE GATE ONLY. This hides app screens from signed-out visitors in the
 * demo, but it is NOT a security boundary. Production enforces auth on the
 * server and in the database (RLS) — see CLAUDE.md product invariants.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  const { prefs, ready, real, synced } = usePrefs();
  const waiting = !ready || (real && prefs.signedIn && !synced);
  const router = useRouter();
  const t = useT();

  useEffect(() => {
    if (!waiting && prefs.signedIn && !prefs.onboarded) router.replace("/onboarding");
  }, [waiting, prefs.signedIn, prefs.onboarded, router]);

  if (waiting) return <div className="min-h-dvh" aria-busy="true" />;

  if (!prefs.signedIn) {
    return (
      <main id="main" className="grid min-h-dvh place-items-center p-6">
        <div className="card max-w-md p-8 text-center">
          <LockKeyhole className="mx-auto size-8 text-fg-2" aria-hidden />
          <h1 className="font-display mt-4 text-2xl font-semibold">{t("กรุณาเข้าสู่ระบบก่อน", "Please sign in first")}</h1>
          <p className="mt-2 text-fg-2">
            {t("ส่วนนี้สำหรับสมาชิกเท่านั้น ผู้เยี่ยมชมดูได้เฉพาะหน้าแนะนำ", "This area is for members. Visitors can see the showcase only.")}
          </p>
          <ButtonLink href="/" className="mt-6">
            {t("ไปหน้าแรก", "Go to the showcase")}
          </ButtonLink>
        </div>
      </main>
    );
  }

  return <AppShell>{children}</AppShell>;
}
