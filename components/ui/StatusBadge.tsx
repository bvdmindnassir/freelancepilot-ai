import type { ApplicationStatus, ClientStatus, InvoiceStatus } from "@/types";

type StatusValue =
  | ApplicationStatus
  | ClientStatus
  | InvoiceStatus
  | "Available Now"
  | "Limited Availability"
  | "Booked";

const STATUS_STYLES: Record<StatusValue, { badge: string; dot: string }> = {
  // Application statuses
  Interviewing: {
    badge: "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/30",
    dot: "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.85)]",
  },
  "Proposal Sent": {
    badge: "bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/30",
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
  },
  Accepted: {
    badge: "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
  },
  Applied: {
    badge: "bg-slate-400/15 text-slate-300 ring-1 ring-inset ring-slate-400/25",
    dot: "bg-slate-400",
  },
  Declined: {
    badge: "bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-400/30",
    dot: "bg-rose-400",
  },
  // Client statuses
  Active: {
    badge: "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
  },
  Retainer: {
    badge: "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-400/30",
    dot: "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]",
  },
  Prospect: {
    badge: "bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-400/30",
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]",
  },
  Completed: {
    badge: "bg-slate-400/15 text-slate-300 ring-1 ring-inset ring-slate-400/25",
    dot: "bg-slate-400",
  },
  // Invoice statuses
  Paid: {
    badge: "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
  },
  Pending: {
    badge: "bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/30",
    dot: "bg-amber-400",
  },
  Overdue: {
    badge: "bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-400/30",
    dot: "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.7)]",
  },
  // Availability
  "Available Now": {
    badge: "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
  },
  "Limited Availability": {
    badge: "bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/30",
    dot: "bg-amber-400",
  },
  Booked: {
    badge: "bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-400/30",
    dot: "bg-rose-400",
  },
};

export function StatusBadge({ status }: { status: StatusValue }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap backdrop-blur-sm ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
