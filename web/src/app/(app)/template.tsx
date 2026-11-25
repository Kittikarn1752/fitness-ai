"use client";

import { motion, useReducedMotion } from "motion/react";

/** Re-mounts on every in-app navigation: a short cinematic fade/rise/de-blur. */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
      // transitionEnd: a leftover `filter: blur(0px)` / transform makes this div the containing block for
      // every `position: fixed` child (it trapped the full-screen camera, 2026-11-25) — reset to none.
      animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
