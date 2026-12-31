"use client";

import { useState, useSyncExternalStore } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Currency = "USD" | "KES";
interface Payment {
  amount: number;
  currency: string;
  payment_date: string;
}

const subscribeNoop = () => () => {};

export function EarningsChart({ payments }: { payments: Payment[] }) {
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [currency, setCurrency] = useState<Currency>("USD");

  // The last six calendar months, oldest first.
  const now = new Date();
  const data = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const earnings = payments
      .filter((p) => p.currency === currency && p.payment_date.startsWith(key))
      .reduce((sum, p) => sum + Number(p.amount), 0);
    return { month: date.toLocaleDateString("en-US", { month: "short" }), earnings };
  });
  const format = (value: number) => `${currency} ${value.toLocaleString("en-US")}`;

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-white sm:text-lg">Earnings, last 6 months</h2>
        <div className="flex gap-1">
          {(["USD", "KES"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setCurrency(item)} aria-pressed={currency === item}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${currency === item ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 h-[300px] min-w-0">
        {isClient && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Tooltip formatter={(value) => [format(Number(value)), "Received"]} cursor={{ fill: "rgba(59,130,246,0.08)" }}
                contentStyle={{ background: "#091128", border: "1px solid #1e3a8a", borderRadius: 12 }} />
              <Bar dataKey="earnings" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
