import Link from "next/link";
import type { ReactNode } from "react";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import { CheckIcon, CompassLogo, ShieldIcon, SparklesIcon } from "@/components/ui/Icons";
import { TiltCard } from "@/components/ui/TiltCard";

const HIGHLIGHTS = [
  "Generate tailored client proposals in seconds",
  "Track every application from pitch to contract",
  "Animated earnings analytics & retainer tracking",
  "Protected by Supabase cookie-based authentication",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid min-h-screen text-slate-100 lg:grid-cols-12">
      <AmbientBackground />

      {/* Left cosmic brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.08] bg-[#070e24]/55 p-10 backdrop-blur-xl lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-blue-500/25 blur-3xl"
        />

        <div className="relative">
          <Link href="/login" className="group inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.75)] transition-transform duration-200 group-hover:scale-105">
              <CompassLogo size={22} />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                FreelancePilot <span className="text-gradient">AI</span>
              </p>
              <p className="text-xs text-slate-400">Futuristic Command Center</p>
            </div>
          </Link>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur-md">
              <SparklesIcon size={13} className="text-cyan-300" />
              Next-Gen Freelancing Platform
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              Command your freelance career with{" "}
              <span className="text-gradient">AI precision.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Sign in to access your glassmorphic workspace for proposals, job applications,
              clients, and revenue intelligence.
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-slate-200">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/30 to-violet-500/30 text-sky-300 ring-1 ring-inset ring-blue-400/35">
                    <CheckIcon size={12} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldIcon size={15} className="text-cyan-400" />
          <span>Secure cookie-based session powered by Supabase Auth</span>
        </div>
      </aside>

      {/* Right floating glass auth card */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile brand header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-[0_0_20px_-4px_rgba(99,102,241,0.75)]">
              <CompassLogo size={20} />
            </div>
            <p className="text-base font-bold tracking-tight text-white">
              FreelancePilot <span className="text-gradient">AI</span>
            </p>
          </div>

          <TiltCard
            maxTilt={3.5}
            glowColor="rgba(139, 92, 246, 0.2)"
            className="card-surface p-6 shadow-[0_24px_80px_-20px_rgba(37,99,235,0.4)] sm:p-8"
          >
            {children}
          </TiltCard>

          <p className="mt-6 text-center text-xs text-slate-500">
            FreelancePilot AI · Protected Workspace
          </p>
        </div>
      </div>
    </div>
  );
}
