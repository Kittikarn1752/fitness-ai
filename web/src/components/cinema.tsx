"use client";

/**
 * Cinematic motion primitives (Motion 14 + Lenis, both MIT — Docs/RESEARCH.md R-03).
 * Every primitive degrades to static, readable content under prefers-reduced-motion.
 */
import Lenis from "lenis";
import { animate, motion, MotionGlobalConfig, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "./ui";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/* Testing aid: append ?static to any URL to jump every Motion animation to its end state
   (stable screenshots / visual review). Has no effect otherwise. */
if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("static")) {
  MotionGlobalConfig.skipAnimations = true;
}

/* ---------------- Smooth scroll (landing only) ---------------- */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: true });
    let id = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}

/* ---------------- Reveal on enter (fade + rise + de-blur) ---------------- */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "p" | "span";
}) {
  const reduced = useReducedMotion();
  const M = motion[as];
  if (reduced) return <M className={className}>{children}</M>;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

/* ---------------- Word segmentation that works for Thai ---------------- */
export function useWords(text: string, locale: string) {
  return useMemo(() => {
    try {
      const seg = new Intl.Segmenter(locale, { granularity: "word" });
      return Array.from(seg.segment(text), (s) => s.segment);
    } catch {
      return text.split(/(\s+)/);
    }
  }, [text, locale]);
}

/** Headline that rises in word by word (when its line scrolls into view).
 *  The observer sits on the unclipped wrapper; words follow via variants. */
export function WordReveal({ text, locale, className, delay = 0 }: { text: string; locale: string; className?: string; delay?: number }) {
  const words = useWords(text, locale);
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;
  return (
    <motion.span
      className={cx("inline-block", className)}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delayChildren: delay, staggerChildren: 0.06 }}
    >
      {words.map((w, i) =>
        /^\s+$/.test(w) ? (
          <span key={i}>{w}</span>
        ) : (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ hidden: { y: "110%", opacity: 0 }, show: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } } }}
            >
              {w}
            </motion.span>
          </span>
        ),
      )}
    </motion.span>
  );
}

/** Statement that lights up word by word as it scrolls through the viewport. */
export function ScrollLitText({ text, locale, className }: { text: string; locale: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const words = useWords(text, locale);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  if (reduced) return <p className={className}>{text}</p>;
  const solid = words.filter((w) => !/^\s+$/.test(w)).length;
  let k = 0;
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        const idx = k++;
        return <LitWord key={i} word={w} progress={scrollYProgress} from={idx / solid} to={(idx + 1) / solid} />;
      })}
    </p>
  );
}
function LitWord({ word, progress, from, to }: { word: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [0.14, 1]);
  return (
    <motion.span aria-hidden style={{ opacity }}>
      {word}
    </motion.span>
  );
}

/* ---------------- Count up when visible ---------------- */
export function CountUp({ to, duration = 1.6, className, from = 0 }: { to: number; duration?: number; className?: string; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduced = useReducedMotion();
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setV(to);
      return;
    }
    const c = animate(from, to, { duration, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, reduced, to, from, duration]);
  return (
    <span ref={ref} className={cx("tabular", className)}>
      {v}
    </span>
  );
}

/* ---------------- Rising embers (deterministic, CSS-driven) ---------------- */
function seeded(n: number) {
  let s = 1337;
  return Array.from({ length: n }, () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  });
}
export function Embers({ count = 26, className }: { count?: number; className?: string }) {
  const r = useMemo(() => seeded(count * 4), [count]);
  return (
    <div aria-hidden className={cx("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="ember"
          style={{
            left: `${r[i * 4] * 100}%`,
            width: `${2 + r[i * 4 + 1] * 3}px`,
            height: `${2 + r[i * 4 + 1] * 3}px`,
            animationDuration: `${7 + r[i * 4 + 2] * 9}s`,
            animationDelay: `${-r[i * 4 + 3] * 14}s`,
            opacity: 0.35 + r[i * 4 + 2] * 0.5,
          }}
        />
      ))}
    </div>
  );
}

/* ---------------- Cursor-follow light for cards ---------------- */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const b = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - b.left}px`);
        el.style.setProperty("--my", `${e.clientY - b.top}px`);
      }}
      className={cx("spotlight-card", className)}
    >
      {children}
    </div>
  );
}
