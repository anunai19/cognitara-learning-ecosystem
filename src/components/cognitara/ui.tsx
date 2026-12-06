import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass p-6", className)}>{children}</div>;
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-mint">{children}</p>
  );
}
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-10 animate-fade-up">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-muted-foreground">{children}</div>}
    </div>
  );
}
export function Bar({ pct, tone = "glow" }: { pct: number; tone?: "glow" | "weak" }) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-muted"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700",
          tone === "weak" ? "bg-destructive" : "bg-glow",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
export function Ring({ pct, size = 140, label }: { pct: number; size?: number; label?: string }) {
  const r = size / 2 - 10,
    c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" x2="1">
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="1" stopColor="var(--lime)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--muted)"
          strokeWidth="10"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-semibold">{pct}%</span>
        {label && <span className="text-xs text-muted-foreground">{label}</span>}
      </div>
    </div>
  );
}
export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 py-1 text-xs font-medium text-lime">
      <span className="size-1.5 rounded-full bg-lime" />
      Demo mode · saved in this browser
    </span>
  );
}
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-border bg-background/80 p-4 font-mono text-sm leading-relaxed text-mint">
      <code>{code}</code>
    </pre>
  );
}
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-glow px-6 py-3 text-sm font-semibold text-primary-foreground transition-shadow hover:shadow-glow disabled:opacity-40 disabled:hover:shadow-none";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-secondary/60 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 disabled:opacity-40";
