import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatShortDate, INITIAL_APPLICATIONS } from "@/lib/demo-data";

export function RecentApplications() {
  const recent = INITIAL_APPLICATIONS.slice(0, 5);

  return (
    <section className="card-surface overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Recent Applications
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Latest job submissions and proposal statuses (demo data)
          </p>
        </div>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          View all applications
          <ArrowRightIcon size={15} />
        </Link>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-6 py-3">Job Title</th>
              <th className="px-6 py-3">Client Name</th>
              <th className="px-6 py-3">Budget</th>
              <th className="px-6 py-3">Application Date</th>
              <th className="px-6 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recent.map((app) => (
              <tr
                key={app.id}
                className="transition hover:bg-blue-50/35"
              >
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-900">{app.jobTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {app.platform} · {app.matchScore}% profile match
                  </p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-800">{app.clientName}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{app.company}</p>
                </td>
                <td className="px-6 py-4 font-medium text-slate-800">
                  {formatCurrency(app.budget)}
                  {app.budgetType === "Hourly" ? "/hr" : ""}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {formatShortDate(app.appliedDate)}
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
      <ul className="divide-y divide-slate-100 md:hidden">
        {recent.map((app) => (
          <li key={app.id} className="space-y-2.5 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{app.jobTitle}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {app.clientName} · {app.company}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{formatShortDate(app.appliedDate)}</span>
              <span className="font-semibold text-slate-800">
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
