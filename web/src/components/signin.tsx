"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Dialog } from "./ui";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Neutral "G" glyph — production must use Google's official branded sign-in button. */
function GGlyph() {
  return (
    <span aria-hidden className="grid size-6 place-items-center rounded-full bg-white font-display text-sm font-bold text-[#1a1a1a]">
      G
    </span>
  );
}

export function GoogleButton({
  size = "lg",
  full = false,
  variant = "primary",
  label,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  full?: boolean;
  variant?: "primary" | "secondary";
  label?: string;
}) {
  const t = useT();
  const router = useRouter();
  const { prefs, set } = usePrefs();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const real = isSupabaseConfigured();
  const start = async () => {
    if (!real) return setOpen(true);
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      // select_account: Google always shows the account chooser, so users can switch accounts after signing out
      options: { redirectTo: `${window.location.origin}/auth/callback`, queryParams: { prompt: "select_account" } },
    });
    if (error) setBusy(false);
  };

  return (
    <>
      <Button size={size} variant={variant} className={full ? "w-full" : undefined} onClick={start} disabled={busy} aria-busy={busy}>
        {variant === "primary" && <GGlyph />}
        {label ?? t("ดำเนินการต่อด้วย Google", "Continue with Google")}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("เข้าสู่ระบบแบบตัวอย่าง", "Demo sign-in")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t("ยกเลิก", "Cancel")}
            </Button>
            <Button
              onClick={() => {
                set({ signedIn: true });
                setOpen(false);
                router.push(prefs.onboarded ? "/home" : "/onboarding");
              }}
            >
              {t("เข้าใช้เป็นผู้ใช้ตัวอย่าง", "Continue as demo user")}
            </Button>
          </>
        }
      >
        <p>
          {t(
            "นี่คือต้นแบบ ยังไม่มีการเชื่อมต่อ Google จริง และไม่มีการส่งข้อมูลใด ๆ ออกไป ข้อมูลทั้งหมดเป็นข้อมูลจำลองที่เก็บไว้ในเบราว์เซอร์นี้เท่านั้น",
            "This is a prototype. Nothing connects to Google and no data leaves this browser. Everything you see is mock data stored locally.",
          )}
        </p>
      </Dialog>
    </>
  );
}
