"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  max = 5,
  className,
  size = "sm",
}: {
  value: number;
  max?: number;
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const sizes = {
    xs: "w-3 h-3",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };
  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      {Array.from({ length: max }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={cn(sizes[size], i < value ? "text-amber-400" : "text-muted-foreground/30")}
          fill="currentColor"
          aria-hidden
        >
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export function CompatibilityRing({
  value,
  size = 56,
  label,
}: {
  value: number;
  size?: number;
  label?: string;
}) {
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color =
    value >= 85 ? "oklch(0.72 0.15 162)" : value >= 70 ? "oklch(0.78 0.16 75)" : "oklch(0.7 0.2 15)";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="oklch(from var(--muted-foreground) l c h / 0.15)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold tabular-nums">{value}</span>
        {label && <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>}
      </div>
    </div>
  );
}

export function PresenceDot({ status, className }: { status: string; className?: string }) {
  const colors: Record<string, string> = {
    online: "bg-emerald-500",
    available: "bg-emerald-500",
    reading: "bg-sky-400",
    watching: "bg-sky-400",
    researching: "bg-violet-400",
    working: "bg-amber-400",
    away: "bg-yellow-400",
    dnd: "bg-rose-500",
    invisible: "bg-muted-foreground/40",
  };
  return (
    <span
      className={cn(
        "inline-block w-2.5 h-2.5 rounded-full ring-2 ring-card",
        colors[status] ?? "bg-muted-foreground/40",
        className
      )}
    />
  );
}

export function LiveBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-400",
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-live" />
      Live
    </span>
  );
}

export function InterestPill({
  name,
  level,
  className,
}: {
  name: string;
  level?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary",
        className
      )}
    >
      {name}
      {level !== undefined && (
        <span className="text-[10px] text-primary/60">{level}/5</span>
      )}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
        )}
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
