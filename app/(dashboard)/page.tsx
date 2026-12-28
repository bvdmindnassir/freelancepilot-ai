import Link from "next/link";
import { EarningsChart } from "@/components/dashboard/EarningsChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentApplications } from "@/components/dashboard/RecentApplications";
import { DemoBanner } from "@/components/ui/DemoBanner";
import {
  BriefcaseIcon,
  FileTextIcon,
  PlusIcon,
  RocketIcon,
  SparklesIcon,
  WalletIcon,
} from "@/components/ui/Icons";
import { StatCard } from "@/components/ui/StatCard";
import {
  formatCurrency,
  INITIAL_APPLICATIONS,
  INITIAL_CLIENTS,
  INITIAL_MONTHLY_EARNINGS,
} from "@/lib/demo-data";

export default function DashboardPage() {
  const totalApplications = INITIAL_APPLICATIONS.length;
  const pendingProposals = INITIAL_APPLICATIONS.filter(
    (item) => item.status === "Proposal Sent"
  ).length;
  const activeProjects = INITIAL_CLIENTS.reduce(
    (sum, client) => sum + client.activeProjects,
    0
  );
  const totalEarnings = INITIAL_MONTHLY_EARNINGS.reduce(
    (sum, month) => sum + month.earnings,
    0
  );

  return (
    <div className="space-y-6">
      {/* Welcome hero section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b132b] via-[#11204a] to-[#1d4ed8] p-6 text-white shadow-lg shadow-slate-900/10 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 ring-1 ring-inset ring-white/15 backdrop-blur-sm">
              <SparklesIcon size={13} className="text-sky-300" />
              Phase 1 · Interactive SaaS Preview
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome to FreelancePilot AI
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-blue-100/90 sm:text-base">
              Manage proposals, job applications, clients, and monthly revenue from one
              streamlined command center built for independent professionals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/proposals"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0b132b] shadow-sm transition hover:bg-blue-50"
            >
              <SparklesIcon size={16} className="text-blue-600" />
              Generate Proposal
            </Link>
            <Link
              href="/applications?new=1"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white/20"
            >
              <PlusIcon size={16} />
              Add Application
            </Link>
            <Link
              href="/earnings"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white/20"
            >
              <WalletIcon size={16} />
              View Earnings
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner />

      {/* KPI statistics cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={String(totalApplications)}
          change="+24%"
          changeLabel="vs last month"
          trend="up"
          accent="blue"
          icon={<BriefcaseIcon size={21} />}
        />
        <StatCard
          title="Active Projects"
          value={String(activeProjects)}
          change="+2"
          changeLabel="new kickoffs this month"
          trend="up"
          accent="sky"
          icon={<RocketIcon size={21} />}
        />
        <StatCard
          title="Pending Proposals"
          value={String(pendingProposals)}
          change="Awaiting"
          changeLabel="avg reply in 3 days"
          trend="neutral"
          accent="indigo"
          icon={<FileTextIcon size={21} />}
        />
        <StatCard
          title="Total Earnings"
          value={formatCurrency(totalEarnings)}
          change="+18.4%"
          changeLabel="annual demo revenue"
          trend="up"
          accent="emerald"
          icon={<WalletIcon size={21} />}
        />
      </section>

      {/* Main analytics & quick actions grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EarningsChart />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>

      {/* Recent applications table */}
      <RecentApplications />
    </div>
  );
}
