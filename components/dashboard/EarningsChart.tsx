"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { formatCurrency, INITIAL_MONTHLY_EARNINGS } from "@/lib/demo-data";

const subscribeNoop = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; dataKey?: string }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const earningsEntry = payload.find((item) => item.dataKey === "earnings");
  const goalEntry = payload.find((item) => item.dataKey === "goal");

  return (
    <div className="rounded-xl border border-blue-400/30 bg-[#091128]/95 px-3.5 py-2.5 shadow-[0_12px_36px_-10px_rgba(37,99,235,0.45)] backdrop-blur-xl">
      <p className="text-xs font-semibold text-white">{label} 2026</p>
      <div className="mt-1.5 space-y-1 text-xs">
        {earningsEntry?.value !== undefined && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.9)]" />
              Earnings
            </span>
            <span className="font-semibold text-white">
              {formatCurrency(earningsEntry.value)}
            </span>
          </div>
        )}
        {goalEntry?.value !== undefined && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              Target
            </span>
            <span className="font-medium text-violet-200">
              {formatCurrency(goalEntry.value)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function EarningsChart() {
  const isClient = useIsClient();
  const [range, setRange] = useState<"6M" | "12M">("12M");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const data =
    range === "6M" ? INITIAL_MONTHLY_EARNINGS.slice(-6) : INITIAL_MONTHLY_EARNINGS;

  const periodTotal = data.reduce((sum, item) => sum + item.earnings, 0);
  const averageMonthly = Math.round(periodTotal / data.length);
  const highestMonth = data.reduce((best, curr) =>
    curr.earnings > best.earnings ? curr : best
  );

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white sm:text-lg">
            Monthly Earnings Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
            Demo revenue trend compared against monthly income goals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            {(["area", "bar"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setChartType(type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                  chartType === type
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            {(["6M", "12M"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRange(option)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  range === option
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mini chart summary strip */}
      <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 sm:gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
            Period Total
          </p>
          <p className="mt-1 text-sm font-bold text-white sm:text-base">
            <AnimatedCounter value={periodTotal} prefix="$" />
          </p>
        </div>
        <div className="border-l border-white/10 pl-3 sm:pl-4">
          <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
            Monthly Avg
          </p>
          <p className="mt-1 text-sm font-bold text-white sm:text-base">
            <AnimatedCounter value={averageMonthly} prefix="$" />
          </p>
        </div>
        <div className="border-l border-white/10 pl-3 sm:pl-4">
          <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
            Best Month
          </p>
          <p className="mt-1 text-sm font-bold text-gradient sm:text-base">
            {highestMonth.month} · {formatCurrency(highestMonth.earnings)}
          </p>
        </div>
      </div>

      {/* Chart viewport */}
      <div className="mt-5 h-[290px] w-full min-w-0 sm:h-[310px]">
        {!isClient ? (
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/[0.03] text-xs text-slate-500">
            Loading chart…
          </div>
        ) : chartType === "area" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="neonFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.42} />
                  <stop offset="55%" stopColor="#8b5cf6" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="neonStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(148,163,184,0.12)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                tickFormatter={(value: number) => `$${value / 1000}k`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="goal"
                stroke="#8b5cf6"
                strokeOpacity={0.65}
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="none"
                animationDuration={750}
              />
              <Area
                type="monotone"
                dataKey="earnings"
                stroke="url(#neonStroke)"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#neonFill)"
                animationDuration={900}
                activeDot={{
                  r: 6,
                  fill: "#38bdf8",
                  stroke: "#091128",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="neonBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="55%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(148,163,184,0.12)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                tickFormatter={(value: number) => `$${value / 1000}k`}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "rgba(59,130,246,0.08)" }}
              />
              <Bar
                dataKey="goal"
                fill="rgba(139,92,246,0.32)"
                radius={[6, 6, 0, 0]}
                maxBarSize={24}
                animationDuration={750}
              />
              <Bar
                dataKey="earnings"
                fill="url(#neonBar)"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
                animationDuration={900}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
