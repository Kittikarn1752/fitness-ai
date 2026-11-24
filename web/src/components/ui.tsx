"use client";

import Link from "next/link";
import { Check, Minus, Plus, X } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ---------------- Button ---------------- */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "quiet";
type Size = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex items-center justify-center gap-2 font-medium select-none transition-[background,transform,border-color,opacity] duration-200 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "btn-primary rounded-full hover:brightness-105",
  secondary: "border border-line text-fg hover:bg-surface-3 rounded-full bg-transparent",
  ghost: "text-fg-2 hover:text-fg hover:bg-surface-2 rounded-full",
  danger: "text-danger hover:bg-surface-2 rounded-full",
  quiet: "bg-surface-2 text-fg hover:bg-surface-3 rounded-full",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-6 text-base",
  xl: "h-16 px-8 text-lg",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cx(base, variants[variant], sizes[size], extra);
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }
>(function Button({ variant = "primary", size = "md", className, type = "button", ...rest }, ref) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest} />;
});

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/* ---------------- Chip (toggle) ---------------- */
export function Chip({
  selected,
  onClick,
  children,
  icon,
  className,
}: {
  selected?: boolean;
  onClick?: () => void;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
        selected
          ? "border-accent bg-accent-soft text-fg"
          : "border-line text-fg-2 hover:bg-surface-2 hover:text-fg",
        className,
      )}
    >
      {icon}
      {children}
      {selected && <Check aria-hidden className="size-4 text-accent" strokeWidth={2.5} />}
    </button>
  );
}

/* ---------------- Segmented (radio group) ---------------- */
export function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
  className,
  size = "md",
}: {
  label: string;
  value: V;
  options: { value: V; label: ReactNode }[];
  onChange: (v: V) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("inline-flex rounded-full border border-line bg-surface-2 p-1", className)}
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const n = (i + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
                onChange(options[n].value);
                refs.current[n]?.focus();
              }
            }}
            className={cx(
              "flex-1 whitespace-nowrap rounded-full px-3.5 font-medium transition-colors",
              size === "sm" ? "h-8 text-[13px]" : "h-9 text-sm",
              on ? "bg-surface-1 text-fg shadow-sm ring-1 ring-line" : "text-fg-2 hover:text-fg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Switch ---------------- */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        // flex track + padding: the knob always stays inside (an absolute knob without `left` sits at the button's centre)
        "inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors",
        checked ? "border-accent bg-accent" : "border-line bg-surface-3",
      )}
    >
      <span
        aria-hidden
        className={cx(
          "size-5.5 rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.35)] transition-transform duration-200 ease-out motion-reduce:transition-none",
          checked ? "translate-x-5 bg-on-accent" : "translate-x-0 bg-fg-2",
        )}
      />
    </button>
  );
}

/* ---------------- Stepper ---------------- */
export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
  suffix?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 p-1" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="−"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="grid size-9 place-items-center rounded-full hover:bg-surface-3 disabled:opacity-30"
      >
        <Minus className="size-4" />
      </button>
      <output aria-live="polite" className="tabular min-w-14 text-center font-display text-lg">
        {value}
        {suffix && <span className="ml-1 text-sm text-fg-2">{suffix}</span>}
      </output>
      <button
        type="button"
        aria-label="+"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="grid size-9 place-items-center rounded-full hover:bg-surface-3 disabled:opacity-30"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

/* ---------------- Tally (segmented progress) ---------------- */
export function Tally({
  total,
  done,
  current,
  label,
  className,
  height = "h-2",
}: {
  total: number;
  done: number;
  current?: number;
  label: string;
  className?: string;
  height?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className={cx("flex gap-1", className)}
    >
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cx(
            "flex-1 rounded-full transition-colors duration-300",
            height,
            i < done ? "bg-accent" : i === current ? "bg-accent/45 live-glow" : "bg-surface-3",
          )}
        />
      ))}
    </div>
  );
}

/* ---------------- Badge ---------------- */
export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "accent" | "warning" | "success" | "danger";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-2 text-fg-2 border-line",
    accent: "bg-accent-soft text-fg border-accent/40",
    warning: "bg-warning/12 text-warning border-warning/40",
    success: "bg-success/12 text-success border-success/40",
    danger: "bg-danger/12 text-danger border-danger/40",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

/* ---------------- Dialog (native <dialog>: focus trap + Esc built in) ---------------- */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto w-[min(92vw,460px)] rounded-[var(--radius-hero)] border border-line bg-surface-1 p-0 text-fg shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 p-6 pb-2">
        <h2 id={titleId} className="font-display text-xl font-semibold">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-surface-2">
          <X className="size-5" />
        </button>
      </div>
      <div className="px-6 pb-4 text-fg-2">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line p-4">{footer}</div>}
    </dialog>
  );
}

/* ---------------- Section heading ---------------- */
export function SectionTitle({ children, action, id }: { children: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 id={id} className="font-display text-lg font-semibold">
        {children}
      </h2>
      {action}
    </div>
  );
}

/* ---------------- Prototype notice ---------------- */
export function ProtoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("rounded-[var(--radius-btn)] border border-dashed border-line bg-surface-2/60 px-3 py-2 text-[13px] text-fg-2", className)}>
      {children}
    </p>
  );
}
