"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRightIcon, PlusIcon, SparklesIcon, WalletIcon } from "@/components/ui/Icons";
import { TiltCard } from "@/components/ui/TiltCard";

const QUICK_ACTIONS = [
  {
    title: "Generate Proposal",
    description: "Draft a tailored client pitch with the demo template engine.",
    href: "/proposals",
    icon: SparklesIcon,
    primary: true,
  },
  {
    title: "Add Application",
    description: "Log a new opportunity and track its status through your pipeline.",
    href: "/applications?new=1",
    icon: PlusIcon,
    primary: false,
  },
  {
    title: "View Earnings",
    description: "Inspect revenue trends, category breakdown, and invoice payouts.",
    href: "/earnings",
    icon: WalletIcon,
    primary: false,
  },
];

export function QuickActions() {
  return (
    <TiltCard glowColor="rgba(139, 92, 246, 0.22)" maxTilt={4} className="card-surface">
      <section className="flex h-full flex-col justify-between p-5 sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-white sm:text-lg">Quick Actions</h2>
          <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
            Jump straight into core freelancing workflows
          </p>

          <div className="mt-4 space-y-3">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className={`group flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all duration-200 ${
                    action.primary
                      ? "border-blue-400/40 bg-gradient-to-r from-blue-600/85 via-indigo-600/85 to-violet-600/85 text-white shadow-[0_10px_28px_-10px_rgba(59,130,246,0.65)] hover:brightness-110"
                      : "border-white/10 bg-white/[0.04] text-slate-100 hover:border-blue-400/35 hover:bg-blue-500/10"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        action.primary
                          ? "bg-white/15 text-white"
                          : "border border-white/10 bg-white/[0.06] text-sky-300 group-hover:border-blue-400/30 group-hover:text-white"
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{action.title}</p>
                      <p
                        className={`mt-0.5 text-xs leading-snug ${
                          action.primary ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRightIcon
                    size={16}
                    className={`shrink-0 transition-transform group-hover:translate-x-1 ${
                      action.primary ? "text-white" : "text-slate-400 group-hover:text-sky-300"
                    }`}
                  />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Animated goal progress bar */}
        <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">December Goal Progress</span>
            <span className="font-bold text-gradient">114%</span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 shadow-[0_0_14px_rgba(59,130,246,0.7)]"
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            $11,420 earned of $10,000 demo monthly target
          </p>
        </div>
      </section>
    </TiltCard>
  );
}
