import Link from "next/link";
import type { ReactNode } from "react";
import { CheckIcon, CompassLogo, ShieldIcon, SparklesIcon } from "@/components/ui/Icons";

const HIGHLIGHTS = [
  "Generate polished client proposals faster",
  "Track every application from pitch to contract",
  "Monitor monthly earnings and client retainers",
  "Protected by Supabase cookie-based authentication",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-[#f4f7fb] lg:grid-cols-12">
      {/* Left dark navy brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b132b] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative">
          <Link href="/login" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-600/30">
              <CompassLogo size={22} />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                FreelancePilot <span className="text-blue-400">AI</span>
              </p>
              <p className="text-xs text-slate-400">Freelancing Command Center</p>
            </div>
          </Link>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 ring-1 ring-inset ring-white/15">
              <SparklesIcon size={13} className="text-sky-300" />
              Built for Modern Freelancers
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              Run your freelance business with clarity and confidence.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Sign in to access your workspace for proposals, job applications, client
              relationships, and revenue analytics.
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-slate-200">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 ring-1 ring-inset ring-blue-400/30">
                    <CheckIcon size={12} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldIcon size={15} className="text-blue-400" />
          <span>Secure cookie-based session powered by Supabase Auth</span>
        </div>
      </aside>

      {/* Right white form panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile brand header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md shadow-blue-600/25">
              <CompassLogo size={20} />
            </div>
            <p className="text-base font-bold tracking-tight text-slate-900">
              FreelancePilot <span className="text-blue-600">AI</span>
            </p>
          </div>

          <div className="card-surface p-6 sm:p-8">{children}</div>

          <p className="mt-6 text-center text-xs text-slate-500">
            FreelancePilot AI · Protected Workspace
          </p>
        </div>
      </div>
    </div>
  );
}
