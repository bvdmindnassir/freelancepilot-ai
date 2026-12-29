"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { PlusIcon, SearchIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatShortDate, INITIAL_APPLICATIONS } from "@/lib/demo-data";
import type { ApplicationStatus, JobApplication } from "@/types";

const STATUS_OPTIONS: Array<"All" | ApplicationStatus> = [
  "All",
  "Applied",
  "Proposal Sent",
  "Interviewing",
  "Accepted",
  "Declined",
];

const PLATFORMS: JobApplication["platform"][] = [
  "Direct",
  "Upwork",
  "Toptal",
  "LinkedIn",
  "Contra",
];

export function ApplicationsManager() {
  const searchParams = useSearchParams();
  const [applications, setApplications] = useState<JobApplication[]>(INITIAL_APPLICATIONS);
  const [statusFilter, setStatusFilter] = useState<"All" | ApplicationStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(() => searchParams.get("new") === "1");
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  const [jobTitle, setJobTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [company, setCompany] = useState("");
  const [platform, setPlatform] = useState<JobApplication["platform"]>("Direct");
  const [budget, setBudget] = useState("5000");
  const [budgetType, setBudgetType] = useState<"Fixed" | "Hourly">("Fixed");
  const [status, setStatus] = useState<ApplicationStatus>("Applied");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === "All" || app.status === statusFilter;
      const matchesQuery =
        !query ||
        app.jobTitle.toLowerCase().includes(query) ||
        app.clientName.toLowerCase().includes(query) ||
        app.company.toLowerCase().includes(query) ||
        app.platform.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [applications, statusFilter, searchQuery]);

  function handleStatusChange(id: string, nextStatus: ApplicationStatus) {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: nextStatus } : app))
    );
    setSelectedApp((prev) =>
      prev && prev.id === id ? { ...prev, status: nextStatus } : prev
    );
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    const parsedBudget = Number(budget);
    const nextItem: JobApplication = {
      id: `app-${Date.now()}`,
      jobTitle: jobTitle.trim(),
      clientName: clientName.trim(),
      company: company.trim() || "Independent Client",
      platform,
      budget: Number.isFinite(parsedBudget) && parsedBudget > 0 ? parsedBudget : 0,
      budgetType,
      appliedDate: "2026-12-28",
      status,
      matchScore: 90,
      notes: notes.trim() || "Added locally during demo session.",
    };
    setApplications((prev) => [nextItem, ...prev]);
    setJobTitle("");
    setClientName("");
    setCompany("");
    setBudget("5000");
    setNotes("");
    setModalOpen(false);
  }

  const acceptedCount = applications.filter((a) => a.status === "Accepted").length;
  const interviewingCount = applications.filter((a) => a.status === "Interviewing").length;
  const pendingCount = applications.filter((a) => a.status === "Proposal Sent").length;

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Pipeline Tracker"
        title="Job Applications"
        description="Track every freelance submission from initial application to signed contract."
        actions={
          <RippleButton onClick={() => setModalOpen(true)} className="px-4 py-2.5 text-sm">
            <PlusIcon size={16} />
            Add Application
          </RippleButton>
        }
      />

      <DemoBanner text="New applications and status changes update in-memory demo state for this session only." />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Total Submitted</p>
          <p className="mt-1 text-2xl font-bold text-white">
            <AnimatedCounter value={applications.length} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Pending Proposals</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            <AnimatedCounter value={pendingCount} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Interviewing</p>
          <p className="mt-1 text-2xl font-bold text-sky-300">
            <AnimatedCounter value={interviewingCount} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Accepted</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            <AnimatedCounter value={acceptedCount} />
          </p>
        </div>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/[0.08] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, client, or platform…"
              className="glass-input w-full py-2 pl-9 pr-3.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === option
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-[0_0_16px_-4px_rgba(59,130,246,0.65)]"
                    : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-white">No applications match your filters</p>
            <p className="mt-1 text-xs text-slate-400">
              Try clearing the search query or selecting a different status.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  <tr>
                    <th className="px-6 py-3">Job Title</th>
                    <th className="px-6 py-3">Client</th>
                    <th className="px-6 py-3">Platform</th>
                    <th className="px-6 py-3">Budget</th>
                    <th className="px-6 py-3">Applied</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {filtered.map((app) => (
                    <tr key={app.id} className="transition hover:bg-blue-500/[0.07]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{app.jobTitle}</p>
                        <p className="mt-0.5 text-xs text-sky-300">
                          {app.matchScore}% match score
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-200">{app.clientName}</p>
                        <p className="text-xs text-slate-400">{app.company}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{app.platform}</td>
                      <td className="px-6 py-4 font-semibold text-white tabular-nums">
                        {formatCurrency(app.budget)}
                        {app.budgetType === "Hourly" ? "/hr" : ""}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {formatShortDate(app.appliedDate)}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          aria-label={`Change status for ${app.jobTitle}`}
                          value={app.status}
                          onChange={(e) =>
                            handleStatusChange(app.id, e.target.value as ApplicationStatus)
                          }
                          className="glass-input rounded-lg px-2.5 py-1.5 text-xs font-medium"
                        >
                          {STATUS_OPTIONS.filter((o) => o !== "All").map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="text-xs font-semibold text-sky-400 transition hover:text-sky-300"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-white/[0.07] md:hidden">
              {filtered.map((app) => (
                <li key={app.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{app.jobTitle}</p>
                      <p className="text-xs text-slate-400">
                        {app.clientName} · {app.company}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      {app.platform} · {formatShortDate(app.appliedDate)}
                    </span>
                    <span className="font-semibold text-white tabular-nums">
                      {formatCurrency(app.budget)}
                      {app.budgetType === "Hourly" ? "/hr" : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className="text-xs font-semibold text-sky-400"
                  >
                    View details & update status
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Job Application"
        description="Log a new freelance opportunity in your local pipeline."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Job Title
            </label>
            <input
              type="text"
              required
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Next.js Customer Portal Redesign"
              className="glass-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Client Name
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g., Jordan Lee"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Company
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Horizon Labs"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as JobApplication["platform"])}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Budget ($)
              </label>
              <input
                type="number"
                min={0}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Rate Type
              </label>
              <select
                value={budgetType}
                onChange={(e) => setBudgetType(e.target.value as "Fixed" | "Hourly")}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                <option value="Fixed">Fixed</option>
                <option value="Hourly">Hourly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Initial Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              className="glass-input w-full px-3 py-2.5 text-sm"
            >
              {STATUS_OPTIONS.filter((o) => o !== "All").map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key deliverables, interview dates, or follow-up notes…"
              className="glass-input w-full resize-none px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <RippleButton type="submit" className="px-4 py-2 text-sm">
              Save Application
            </RippleButton>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.jobTitle ?? "Application Details"}
        description={
          selectedApp ? `${selectedApp.clientName} · ${selectedApp.company}` : undefined
        }
      >
        {selectedApp && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div>
                <p className="text-xs text-slate-400">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedApp.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Proposed Budget</p>
                <p className="mt-0.5 text-base font-bold text-white tabular-nums">
                  {formatCurrency(selectedApp.budget)}
                  {selectedApp.budgetType === "Hourly" ? "/hr" : " fixed"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Platform</p>
                <p className="mt-1 font-semibold text-white">{selectedApp.platform}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Applied Date</p>
                <p className="mt-1 font-semibold text-white">
                  {formatShortDate(selectedApp.appliedDate)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-300">Notes</p>
              <p className="mt-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-sm leading-relaxed text-slate-200">
                {selectedApp.notes}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Update Status
              </label>
              <select
                value={selectedApp.status}
                onChange={(e) =>
                  handleStatusChange(selectedApp.id, e.target.value as ApplicationStatus)
                }
                className="glass-input w-full px-3.5 py-2.5 text-sm font-medium"
              >
                {STATUS_OPTIONS.filter((o) => o !== "All").map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
