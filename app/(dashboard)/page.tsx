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
import { RippleLink } from "@/components/ui/RippleButton";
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
      {/* Futuristic glowing hero section */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-400/25 bg-gradient-to-br from-[#0c1a42]/90 via-[#111942]/88 to-[#27185c]/80 p-6 shadow-[0_20px_60px_-20px_rgba(37,99,235,0.45)] backdrop-blur-2xl sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/28 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl"
        />
        <div aria-hidden="true" className="cyber-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-md">
              <SparklesIcon size={13} className="text-cyan-300" />
              Next-Gen Freelancing Command Center
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Welcome to <span className="text-gradient">FreelancePilot AI</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
              Manage proposals, job applications, clients, and monthly revenue from one
              intelligent, glowing workspace built for independent professionals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <RippleLink href="/proposals" variant="primary" className="px-4 py-2.5 text-sm">
              <SparklesIcon size={16} />
              Generate Proposal
            </RippleLink>
            <RippleLink href="/applications?new=1" variant="glass" className="px-4 py-2.5 text-sm">
              <PlusIcon size={16} />
              Add Application
            </RippleLink>
            <RippleLink href="/earnings" variant="glass" className="px-4 py-2.5 text-sm">
              <WalletIcon size={16} />
              View Earnings
            </RippleLink>
          </div>
        </div>
      </section>

      <DemoBanner />

      {/* 3D Tilt KPI statistics cards with animated counters */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={String(totalApplications)}
          numericValue={totalApplications}
          change="+24%"
          changeLabel="vs last month"
          trend="up"
          accent="blue"
          icon={<BriefcaseIcon size={21} />}
        />
        <StatCard
          title="Active Projects"
          value={String(activeProjects)}
          numericValue={activeProjects}
          change="+2"
          changeLabel="new kickoffs this month"
          trend="up"
          accent="sky"
          icon={<RocketIcon size={21} />}
        />
        <StatCard
          title="Pending Proposals"
          value={String(pendingProposals)}
          numericValue={pendingProposals}
          change="Awaiting"
          changeLabel="avg reply in 3 days"
          trend="neutral"
          accent="violet"
          icon={<FileTextIcon size={21} />}
        />
        <StatCard
          title="Total Earnings"
          value={formatCurrency(totalEarnings)}
          numericValue={totalEarnings}
          valuePrefix="$"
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
