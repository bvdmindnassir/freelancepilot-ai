"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DemoBanner } from "@/components/ui/DemoBanner";
import {
  ClockIcon,
  DollarIcon,
  DownloadIcon,
  TrendingUpIcon,
  WalletIcon,
} from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CATEGORY_EARNINGS,
  formatCurrency,
  formatShortDate,
  INITIAL_INVOICES,
  INITIAL_MONTHLY_EARNINGS,
} from "@/lib/demo-data";
import type { InvoiceStatus } from "@/types";

const subscribeNoop = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

interface BarTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; dataKey?: string }>;
  label?: string;
}

function RevenueTooltip({ active, payload, label }: BarTooltipProps) {
  if (!active || !payload?.length) return null;
  const rev = payload.find((p) => p.dataKey === "earnings");
  const goal = payload.find((p) => p.dataKey === "goal");
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-semibold text-slate-900">{label} 2026</p>
      {rev?.value !== undefined && (
        <p className="mt-1 text-blue-600 font-semibold">
          Revenue: {formatCurrency(rev.value)}
        </p>
      )}
      {goal?.value !== undefined && (
        <p className="text-slate-500">Goal: {formatCurrency(goal.value)}</p>
      )}
    </div>
  );
}

export function EarningsAnalytics() {
  const isClient = useIsClient();
  const [invoiceFilter, setInvoiceFilter] = useState<"All" | InvoiceStatus>("All");

  const totalEarned = INITIAL_MONTHLY_EARNINGS.reduce((sum, m) => sum + m.earnings, 0);
  const currentMonth = INITIAL_MONTHLY_EARNINGS[INITIAL_MONTHLY_EARNINGS.length - 1];
  const avgMonthly = Math.round(totalEarned / INITIAL_MONTHLY_EARNINGS.length);
  const pendingTotal = INITIAL_INVOICES.filter((i) => i.status !== "Paid").reduce(
    (sum, i) => sum + i.amount,
    0
  );

  const filteredInvoices = useMemo(
    () =>
      invoiceFilter === "All"
        ? INITIAL_INVOICES
        : INITIAL_INVOICES.filter((inv) => inv.status === invoiceFilter),
    [invoiceFilter]
  );

  function handleExportCsv() {
    const headers = ["Invoice,Client,Project,Issued,Due,Amount,Status"];
    const rows = filteredInvoices.map(
      (i) =>
        `${i.invoiceNumber},"${i.clientName}","${i.project}",${i.issuedDate},${i.dueDate},${i.amount},${i.status}`
    );
    const blob = new Blob([[...headers, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "freelancepilot-demo-invoices.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Revenue Analytics"
        title="Earnings"
        description="Monitor annual revenue, monthly goal attainment, income streams, and client invoices."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <DownloadIcon size={16} />
            Export CSV
          </button>
        }
      />

      <DemoBanner text="Financial totals, category breakdowns, and invoices are simulated sample figures for Phase 1." />

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Annual Earnings"
          value={formatCurrency(totalEarned)}
          change="+18.4%"
          changeLabel="vs prior demo year"
          trend="up"
          accent="blue"
          icon={<WalletIcon size={21} />}
        />
        <StatCard
          title="This Month (Dec)"
          value={formatCurrency(currentMonth.earnings)}
          change="+10.0%"
          changeLabel="above November"
          trend="up"
          accent="emerald"
          icon={<TrendingUpIcon size={21} />}
        />
        <StatCard
          title="Monthly Average"
          value={formatCurrency(avgMonthly)}
          change="Consistent"
          changeLabel="across 12 months"
          trend="up"
          accent="sky"
          icon={<DollarIcon size={21} />}
        />
        <StatCard
          title="Outstanding Invoices"
          value={formatCurrency(pendingTotal)}
          change="2 open"
          changeLabel="1 pending · 1 overdue"
          trend="neutral"
          accent="indigo"
          icon={<ClockIcon size={21} />}
        />
      </section>

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card-surface p-5 sm:p-6 xl:col-span-2">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Revenue vs. Monthly Target
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Full-year 2026 earnings performance (demonstration figures)
            </p>
          </div>
          <div className="mt-5 h-[290px] w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={INITIAL_MONTHLY_EARNINGS}
                  margin={{ top: 8, right: 10, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    tickFormatter={(v: number) => `$${v / 1000}k`}
                  />
                  <Tooltip content={<RevenueTooltip />} cursor={{ fill: "#eff6ff" }} />
                  <Bar dataKey="goal" fill="#dbeafe" radius={[6, 6, 0, 0]} maxBarSize={22} />
                  <Bar
                    dataKey="earnings"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
                Loading revenue chart…
              </div>
            )}
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Income by Service
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Share of annual demo revenue</p>
          </div>
          <div className="mt-4 h-[210px] w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={CATEGORY_EARNINGS}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {CATEGORY_EARNINGS.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
                Loading breakdown…
              </div>
            )}
          </div>
          <ul className="mt-3 space-y-2.5 text-xs">
            {CATEGORY_EARNINGS.map((item) => {
              const pct = Math.round((item.value / totalEarned) * 100);
              return (
                <li key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.value)}{" "}
                    <span className="font-normal text-slate-400">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Invoices table */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Invoices & Payouts
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Recent billing records (demonstration data)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Paid", "Pending", "Overdue"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setInvoiceFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  invoiceFilter === status
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Client & Project</th>
                <th className="px-6 py-3">Issued</th>
                <th className="px-6 py-3">Due</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="transition hover:bg-blue-50/30">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{inv.clientName}</p>
                    <p className="text-xs text-slate-500">{inv.project}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {formatShortDate(inv.issuedDate)}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {formatShortDate(inv.dueDate)}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {formatCurrency(inv.amount)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <StatusBadge status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
