import type { ReactNode } from "react";
import { TrendingDownIcon, TrendingUpIcon } from "./Icons";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeLabel: string;
  trend?: "up" | "down" | "neutral";
  icon: ReactNode;
  accent?: "blue" | "indigo" | "sky" | "emerald";
}

const ACCENT_MAP = {
  blue: "bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100",
  indigo: "bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100",
  sky: "bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100",
};

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  trend = "up",
  icon,
  accent = "blue",
}: StatCardProps) {
  return (
    <div className="card-surface card-surface-hover p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${ACCENT_MAP[accent]}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
            trend === "up"
              ? "bg-emerald-50 text-emerald-700"
              : trend === "down"
                ? "bg-rose-50 text-rose-700"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {trend === "up" && <TrendingUpIcon size={13} />}
          {trend === "down" && <TrendingDownIcon size={13} />}
          {change}
        </span>
        <span className="truncate text-slate-500">{changeLabel}</span>
      </div>
    </div>
  );
}
