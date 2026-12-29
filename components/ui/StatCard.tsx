"use client";

import type { ReactNode } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
import { TrendingDownIcon, TrendingUpIcon } from "./Icons";
import { TiltCard } from "./TiltCard";

interface StatCardProps {
  title: string;
  value: string;
  numericValue?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  change: string;
  changeLabel: string;
  trend?: "up" | "down" | "neutral";
  icon: ReactNode;
  accent?: "blue" | "indigo" | "sky" | "emerald" | "violet";
}

const ACCENT_MAP = {
  blue: {
    icon: "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/30 shadow-[0_0_16px_-4px_rgba(59,130,246,0.55)]",
    glow: "rgba(59, 130, 246, 0.24)",
  },
  indigo: {
    icon: "bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30 shadow-[0_0_16px_-4px_rgba(99,102,241,0.55)]",
    glow: "rgba(99, 102, 241, 0.24)",
  },
  violet: {
    icon: "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-400/30 shadow-[0_0_16px_-4px_rgba(139,92,246,0.55)]",
    glow: "rgba(139, 92, 246, 0.26)",
  },
  sky: {
    icon: "bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-400/30 shadow-[0_0_16px_-4px_rgba(56,189,248,0.55)]",
    glow: "rgba(56, 189, 248, 0.22)",
  },
  emerald: {
    icon: "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30 shadow-[0_0_16px_-4px_rgba(52,211,153,0.55)]",
    glow: "rgba(52, 211, 153, 0.22)",
  },
};

export function StatCard({
  title,
  value,
  numericValue,
  valuePrefix,
  valueSuffix,
  change,
  changeLabel,
  trend = "up",
  icon,
  accent = "blue",
}: StatCardProps) {
  const palette = ACCENT_MAP[accent];

  return (
    <TiltCard glowColor={palette.glow} className="card-surface card-surface-hover">
      <div className="flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              {title}
            </p>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-[1.85rem]">
              {numericValue !== undefined ? (
                <AnimatedCounter
                  value={numericValue}
                  prefix={valuePrefix}
                  suffix={valueSuffix}
                />
              ) : (
                value
              )}
            </p>
          </div>
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${palette.icon}`}
          >
            {icon}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
              trend === "up"
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/25"
                : trend === "down"
                  ? "bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-400/25"
                  : "bg-slate-500/20 text-slate-300 ring-1 ring-inset ring-slate-400/20"
            }`}
          >
            {trend === "up" && <TrendingUpIcon size={13} />}
            {trend === "down" && <TrendingDownIcon size={13} />}
            {change}
          </span>
          <span className="truncate text-slate-400">{changeLabel}</span>
        </div>
      </div>
    </TiltCard>
  );
}
