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

import {
  ClockIcon,
  DollarIcon,
  DownloadIcon,
  TrendingUpIcon,
  WalletIcon,
} from "@/components/ui/Icons";

import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

type Currency = "USD" | "KES";
type InvoiceStatus = "Paid" | "Pending" | "Overdue";
type FilterStatus = "All" | InvoiceStatus;

interface InvoiceRecord {
  id: string;
  user_id: string;
  client_id: string;
  invoice_number: string;
  project_name: string;
  amount: number;
  currency: Currency;
  status: InvoiceStatus;
  issued_date: string;
  due_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface PaymentRecord {
  id: string;
  user_id: string;
  invoice_id: string;
  amount: number;
  currency: Currency;
  payment_date: string;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
}

interface EarningsAnalyticsProps {
  initialInvoices: InvoiceRecord[];
  initialPayments: PaymentRecord[];
}

const COLORS = [
  "#3b82f6",
  "#38bdf8",
  "#8b5cf6",
  "#6366f1",
];

const subscribeNoop = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-KE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function csvCell(value: string | number) {
  const text = String(value);

  const safe = /^[\s]*[=+\-@\t\r]/.test(text)
    ? `'${text}`
    : text;

  return `"${safe.replace(/"/g, '""')}"`;
}

export function EarningsAnalytics({
  initialInvoices,
  initialPayments,
}: EarningsAnalyticsProps) {
  const isClient = useIsClient();

  const [currency, setCurrency] = useState<Currency>("USD");

  const [invoiceFilter, setInvoiceFilter] =
    useState<FilterStatus>("All");

  const invoices = useMemo(
    () =>
      initialInvoices.filter(
        (invoice) => invoice.currency === currency
      ),
    [initialInvoices, currency]
  );

  const payments = useMemo(
    () =>
      initialPayments.filter(
        (payment) => payment.currency === currency
      ),
    [initialPayments, currency]
  );

  const totalEarned = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  const pendingTotal = invoices
    .filter((invoice) => invoice.status !== "Paid")
    .reduce(
      (sum, invoice) => sum + Number(invoice.amount),
      0
    );

  const filteredInvoices =
    invoiceFilter === "All"
      ? invoices
      : invoices.filter(
          (invoice) => invoice.status === invoiceFilter
        );

  const monthlyEarnings = useMemo(() => {
    const year = new Date().getFullYear();

    const months = Array.from(
      { length: 12 },
      (_, index) => ({
        month: new Date(year, index, 1).toLocaleString(
          "en-US",
          { month: "short" }
        ),
        earnings: 0,
      })
    );

    for (const payment of payments) {
      const date = new Date(payment.payment_date);

      if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== year
      ) {
        continue;
      }

      months[date.getMonth()].earnings += Number(
        payment.amount
      );
    }

    return months;
  }, [payments]);

  const currentMonthEarnings = useMemo(() => {
    const now = new Date();

    return payments
      .filter((payment) => {
        const date = new Date(payment.payment_date);

        return (
          !Number.isNaN(date.getTime()) &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      })
      .reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      );
  }, [payments]);

  const averageMonthly =
    monthlyEarnings.reduce(
      (sum, month) => sum + month.earnings,
      0
    ) / 12;

  const incomeByProject = useMemo(() => {
    const invoiceMap = new Map(
      initialInvoices.map((invoice) => [
        invoice.id,
        invoice.project_name,
      ])
    );

    const totals = new Map<string, number>();

    for (const payment of payments) {
      const project =
        invoiceMap.get(payment.invoice_id) ??
        "Other Projects";

      totals.set(
        project,
        (totals.get(project) ?? 0) +
          Number(payment.amount)
      );
    }

    return Array.from(
      totals,
      ([name, value]) => ({ name, value })
    ).sort((a, b) => b.value - a.value);
  }, [initialInvoices, payments]);

  function handleExportCsv() {
    const headers = [
      "Invoice",
      "Client ID",
      "Project",
      "Issued",
      "Due",
      "Currency",
      "Amount",
      "Status",
    ];

    const rows = filteredInvoices.map((invoice) =>
      [
        invoice.invoice_number,
        invoice.client_id,
        invoice.project_name,
        invoice.issued_date,
        invoice.due_date,
        invoice.currency,
        invoice.amount,
        invoice.status,
      ]
        .map(csvCell)
        .join(",")
    );

    const csv = [
      headers.map(csvCell).join(","),
      ...rows,
    ].join("\r\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `freelancepilot-invoices-${currency}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Revenue Analytics"
        title="Earnings"
        description="Track real invoices, received payments, and freelance revenue."
        actions={
          <RippleButton
            variant="glass"
            onClick={handleExportCsv}
            className="px-4 py-2.5 text-sm"
          >
            <DownloadIcon size={16} />
            Export CSV
          </RippleButton>
        }
      />

      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <p className="text-sm font-semibold text-white">
            Reporting Currency
          </p>
          <p className="text-xs text-slate-400">
            USD and KES are displayed separately.
          </p>
        </div>

        <div className="flex gap-2">
          {(["USD", "KES"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCurrency(item)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                currency === item
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                  : "border border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Received"
          value={formatMoney(totalEarned, currency)}
          numericValue={totalEarned}
          change="Actual payments"
          changeLabel="Recorded payments"
          trend="neutral"
          accent="blue"
          icon={<WalletIcon size={21} />}
        />

        <StatCard
          title="This Month"
          value={formatMoney(currentMonthEarnings, currency)}
          numericValue={currentMonthEarnings}
          change="Current month"
          changeLabel="Payments received"
          trend="neutral"
          accent="emerald"
          icon={<TrendingUpIcon size={21} />}
        />

        <StatCard
          title="Monthly Average"
          value={formatMoney(averageMonthly, currency)}
          numericValue={averageMonthly}
          change="Calendar year"
          changeLabel="Average across 12 months"
          trend="neutral"
          accent="sky"
          icon={<DollarIcon size={21} />}
        />

        <StatCard
          title="Outstanding Invoices"
          value={formatMoney(pendingTotal, currency)}
          numericValue={pendingTotal}
          change={`${invoices.filter(
            (invoice) => invoice.status !== "Paid"
          ).length} open`}
          changeLabel="Pending and overdue invoices"
          trend="neutral"
          accent="violet"
          icon={<ClockIcon size={21} />}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card-surface p-5 sm:p-6 xl:col-span-2">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-semibold text-white sm:text-lg">
              Monthly Revenue
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Payments received during the current year
            </p>
          </div>

          <div className="mt-5 h-[290px] w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyEarnings}
                  margin={{
                    top: 8,
                    right: 10,
                    left: -12,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(148,163,184,0.12)"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 12,
                    }}
                  />

                  <Tooltip
                    formatter={(value) =>
                      formatMoney(Number(value ?? 0), currency)
                    }
                  />

                  <Bar
                    dataKey="earnings"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                    animationDuration={900}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Loading revenue chart...
              </div>
            )}
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-semibold text-white sm:text-lg">
              Income by Project
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Breakdown of received payments
            </p>
          </div>

          {incomeByProject.length === 0 ? (
            <div className="flex h-[250px] items-center justify-center text-center text-sm text-slate-400">
              No payment records yet.
            </div>
          ) : (
            <>
              <div className="mt-4 h-[210px] w-full min-w-0">
                {isClient && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={incomeByProject}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={84}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {incomeByProject.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              COLORS[index % COLORS.length]
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) =>
                          formatMoney(
                            Number(value ?? 0),
                            currency
                          )
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <ul className="mt-3 space-y-2.5 text-xs">
                {incomeByProject.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-300">
                      {item.name}
                    </span>

                    <span className="font-semibold text-white">
                      {formatMoney(item.value, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-white sm:text-lg">
              Invoices & Payouts
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Billing records from Supabase
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", "Paid", "Pending", "Overdue"] as const).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setInvoiceFilter(item)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    invoiceFilter === item
                      ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                      : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09]"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs font-semibold tracking-wide text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Project</th>
                <th className="px-6 py-3">Issued</th>
                <th className="px-6 py-3">Due</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3 text-right">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.07]">
              {filteredInvoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="transition hover:bg-blue-500/[0.07]"
                >
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-sky-300">
                    {invoice.invoice_number}
                  </td>

                  <td className="px-6 py-4 font-semibold text-white">
                    {invoice.project_name}
                  </td>

                  <td className="px-6 py-4 text-slate-400">
                    {formatDate(invoice.issued_date)}
                  </td>

                  <td className="px-6 py-4 text-slate-400">
                    {formatDate(invoice.due_date)}
                  </td>

                  <td className="px-6 py-4 font-semibold text-white">
                    {formatMoney(
                      Number(invoice.amount),
                      invoice.currency
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <StatusBadge status={invoice.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInvoices.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-400">
              No invoices found for this currency and status.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
