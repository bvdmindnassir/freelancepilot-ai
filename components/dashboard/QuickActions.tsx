import Link from "next/link";
import { ArrowRightIcon, PlusIcon, SparklesIcon, WalletIcon } from "@/components/ui/Icons";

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
    <section className="card-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Quick Actions</h2>
      <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
        Jump straight into core freelancing workflows
      </p>

      <div className="mt-4 space-y-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className={`group flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all duration-150 ${
                action.primary
                  ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-700"
                  : "border-slate-200 bg-slate-50/70 text-slate-900 hover:border-blue-200 hover:bg-blue-50/60"
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    action.primary
                      ? "bg-white/15 text-white"
                      : "bg-white text-blue-600 ring-1 ring-inset ring-slate-200 group-hover:ring-blue-200"
                  }`}
                >
                  <Icon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{action.title}</p>
                  <p
                    className={`mt-0.5 text-xs leading-snug ${
                      action.primary ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {action.description}
                  </p>
                </div>
              </div>
              <ArrowRightIcon
                size={16}
                className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  action.primary ? "text-white" : "text-slate-400 group-hover:text-blue-600"
                }`}
              />
            </Link>
          );
        })}
      </div>

      {/* Pipeline progress mini breakdown */}
      <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">December Goal Progress</span>
          <span className="font-bold text-blue-600">114%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          $11,420 earned of $10,000 demo monthly target
        </p>
      </div>
    </section>
  );
}
