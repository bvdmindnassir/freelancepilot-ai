import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatShortDate } from "@/lib/demo-data";

import type { JobApplication } from "@/types";

export function RecentApplications({ applications: recent }: { applications: JobApplication[] }) {

  return (
    <section className="card-surface overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-white/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-white sm:text-lg">
            Recent Applications
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
            Latest job submissions and proposal statuses
          </p>
        </div>
        <Link
          href="/applications"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 transition hover:text-sky-300"
        >
          View all applications
          <ArrowRightIcon
            size={15}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {recent.length === 0 && (
        <p className="px-6 py-8 text-center text-sm text-slate-400">No applications yet.</p>
      )}

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.03] text-xs font-semibold tracking-wide text-slate-400 uppercase">
            <tr>
              <th className="px-6 py-3">Job Title</th>
              <th className="px-6 py-3">Client Name</th>
              <th className="px-6 py-3">Budget</th>
              <th className="px-6 py-3">Application Date</th>
              <th className="px-6 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.07]">
            {recent.map((app) => (
              <tr
                key={app.id}
                className="transition hover:bg-blue-500/[0.07]"
              >
                <td className="px-6 py-4">
                  <p className="font-semibold text-white">{app.jobTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {app.platform}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-200">{app.clientName}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{app.company}</p>
                </td>
                <td className="px-6 py-4 font-medium text-slate-100 tabular-nums">
                  {formatCurrency(app.budget)}
                  {app.budgetType === "Hourly" ? "/hr" : ""}
                </td>
                <td className="px-6 py-4 text-slate-400">
                  {formatShortDate(app.appliedDate.slice(0, 10))}
                </td>
                <td className="px-6 py-4 text-right">
                  <StatusBadge status={app.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <ul className="divide-y divide-white/[0.07] md:hidden">
        {recent.map((app) => (
          <li key={app.id} className="space-y-2.5 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-white">{app.jobTitle}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {app.clientName} · {app.company}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{formatShortDate(app.appliedDate.slice(0, 10))}</span>
              <span className="font-semibold text-slate-200 tabular-nums">
                {formatCurrency(app.budget)}
                {app.budgetType === "Hourly" ? "/hr" : ""}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
