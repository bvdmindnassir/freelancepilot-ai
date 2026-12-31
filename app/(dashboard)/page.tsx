import { EarningsChart } from "@/components/dashboard/EarningsChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentApplications } from "@/components/dashboard/RecentApplications";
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
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { mapDatabaseApplication } from "@/lib/application-mapper";

const money = (value: number, currency: "USD" | "KES") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="card-surface p-8 text-center text-sm text-slate-400">Loading your dashboard...</div>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return <div className="card-surface p-6 text-sm text-red-300">Please sign in to view your dashboard.</div>;
  }
  const userId = auth.user.id;

  const [apps, clients, payments] = await Promise.all([
    supabase.from("job_applications").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("clients").select("status").eq("user_id", userId),
    supabase.from("payments").select("amount, currency, payment_date").eq("user_id", userId),
  ]);
  if (apps.error || clients.error || payments.error) {
    return <div className="card-surface p-6 text-sm text-red-300">Unable to load your dashboard. Please refresh the page.</div>;
  }

  const applications = apps.data.map(mapDatabaseApplication);
  const totalApplications = applications.length;
  const pendingProposals = applications.filter((item) => item.status === "Proposal Sent").length;
  const activeClients = clients.data.filter((c) => c.status === "Active" || c.status === "Retainer").length;
  const total = (currency: "USD" | "KES") =>
    payments.data
      .filter((p) => p.currency === currency)
      .reduce((sum, p) => sum + Math.round(Number(p.amount) * 100), 0) / 100;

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

      {/* 3D Tilt KPI statistics cards with animated counters */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={String(totalApplications)}
          change={"All time"}
          changeLabel="saved to your account"
          trend="neutral"
          accent="blue"
          icon={<BriefcaseIcon size={21} />}
        />
        <StatCard
          title="Active Clients"
          value={String(activeClients)}
          change={"Current"}
          changeLabel="active and retainer"
          trend="neutral"
          accent="sky"
          icon={<RocketIcon size={21} />}
        />
        <StatCard
          title="Pending Proposals"
          value={String(pendingProposals)}
          change={"Awaiting"}
          changeLabel="marked Proposal Sent"
          trend="neutral"
          accent="violet"
          icon={<FileTextIcon size={21} />}
        />
        <StatCard
          title="Total Earnings"
          value={money(total("USD"), "USD")}
          change={money(total("KES"), "KES")}
          changeLabel="received in shillings"
          trend="neutral"
          accent="emerald"
          icon={<WalletIcon size={21} />}
        />
      </section>

      {/* Main analytics & quick actions grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EarningsChart payments={payments.data} />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>

      {/* Recent applications table */}
      <RecentApplications applications={applications.slice(0, 5)} />
    </div>
  );
}
