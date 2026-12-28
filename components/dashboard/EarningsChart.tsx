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
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-slate-900">{label} 2026</p>
      <div className="mt-1.5 space-y-1 text-xs">
        {earningsEntry?.value !== undefined && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Earnings
            </span>
            <span className="font-semibold text-slate-900">
              {formatCurrency(earningsEntry.value)}
            </span>
          </div>
        )}
        {goalEntry?.value !== undefined && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-sky-300" />
              Target
            </span>
            <span className="font-medium text-slate-700">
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
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Monthly Earnings Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Demo revenue trend compared against monthly income goals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(["area", "bar"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setChartType(type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                  chartType === type
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(["6M", "12M"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRange(option)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  range === option
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mini chart summary strip */}
      <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-slate-50/90 p-3.5 sm:gap-4">
        <div>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Period Total
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
            {formatCurrency(periodTotal)}
          </p>
        </div>
        <div className="border-l border-slate-200 pl-3 sm:pl-4">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Monthly Avg
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
            {formatCurrency(averageMonthly)}
          </p>
        </div>
        <div className="border-l border-slate-200 pl-3 sm:pl-4">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Best Month
          </p>
          <p className="mt-1 text-sm font-bold text-blue-600 sm:text-base">
            {highestMonth.month} · {formatCurrency(highestMonth.earnings)}
          </p>
        </div>
      </div>

      {/* Chart viewport */}
      <div className="mt-5 h-[290px] w-full min-w-0 sm:h-[310px]">
        {!isClient ? (
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
            Loading chart…
          </div>
        ) : chartType === "area" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="electricFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(value: number) => `$${value / 1000}k`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="goal"
                stroke="#93c5fd"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="none"
              />
              <Area
                type="monotone"
                dataKey="earnings"
                stroke="#2563eb"
                strokeWidth={2.75}
                fillOpacity={1}
                fill="url(#electricFill)"
                activeDot={{ r: 5, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(value: number) => `$${value / 1000}k`}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#eff6ff" }} />
              <Bar dataKey="goal" fill="#bfdbfe" radius={[6, 6, 0, 0]} maxBarSize={24} />
              <Bar dataKey="earnings" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
