"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { MailIcon, MapPinIcon, PlusIcon, SearchIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { formatCurrency, formatShortDate } from "@/lib/demo-data";
import { createClientRecord } from "@/app/(dashboard)/clients/actions";
import type { Client, ClientStatus } from "@/types";

const CLIENT_STATUSES: Array<"All" | ClientStatus> = [
  "All",
  "Active",
  "Retainer",
  "Prospect",
  "Completed",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ClientsDirectory({ initialClients }: { initialClients: Client[] }) {
  const clients = initialClients;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ClientStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeClient, setActiveClient] = useState<Client | null>(null);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [industry, setIndustry] = useState("");
  const [status, setStatus] = useState<ClientStatus>("Prospect");
  const [recentProject, setRecentProject] = useState("");

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return clients.filter((client) => {
      const matchesStatus = statusFilter === "All" || client.status === statusFilter;
      const matchesQuery =
        !query ||
        client.name.toLowerCase().includes(query) ||
        client.company.toLowerCase().includes(query) ||
        client.industry.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [clients, statusFilter, searchQuery]);

  const totalSpent = clients.reduce((sum, c) => sum + c.totalSpent, 0);
  const retainerCount = clients.filter((c) => c.status === "Retainer").length;
  const activeCount = clients.filter(
    (c) => c.status === "Active" || c.status === "Retainer"
  ).length;

  function handleAddClient(event: FormEvent) {
    event.preventDefault();
    if (isPending || !name.trim() || !company.trim()) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await createClientRecord({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          location: location.trim(),
          industry: industry.trim(),
          recent_project: recentProject.trim(),
          status,
        });
        if (!result.success) {
          setError(`Not saved: ${result.error}`);
          return;
        }
        setName("");
        setCompany("");
        setEmail("");
        setLocation("");
        setIndustry("");
        setRecentProject("");
        setModalOpen(false);
      } catch {
        setError("Not saved. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Relationship Hub"
        title="Clients"
        description="Manage active retainers, ongoing engagements, and prospective client accounts."
        actions={
          <RippleButton onClick={() => setModalOpen(true)} className="px-4 py-2.5 text-sm">
            <PlusIcon size={16} />
            Add Client
          </RippleButton>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Total Clients</p>
          <p className="mt-1 text-2xl font-bold text-white">
            <AnimatedCounter value={clients.length} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Active & Retainers</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            <AnimatedCounter value={activeCount} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Retainer Accounts</p>
          <p className="mt-1 text-2xl font-bold text-violet-300">
            <AnimatedCounter value={retainerCount} />
          </p>
        </div>
        <div className="card-surface card-surface-hover p-4">
          <p className="text-xs font-medium text-slate-400">Lifetime Value</p>
          <p className="mt-1 text-2xl font-bold text-gradient">
            <AnimatedCounter value={totalSpent} prefix="$" />
          </p>
        </div>
      </div>

      <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients or industries…"
            className="glass-input w-full py-2 pl-9 pr-3.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CLIENT_STATUSES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === option
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-[0_0_16px_-4px_rgba(99,102,241,0.65)]"
                  : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface px-6 py-14 text-center">
          <p className="text-sm font-semibold text-white">No clients match your search</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the filter or add a client.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client) => (
            <TiltCard
              key={client.id}
              maxTilt={5}
              glowColor="rgba(139, 92, 246, 0.2)"
              className="card-surface card-surface-hover"
            >
              <article className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg ${client.avatarColor}`}
                    >
                      {getInitials(client.name)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">
                        {client.name}
                      </h2>
                      <p className="truncate text-xs text-slate-400">{client.company}</p>
                    </div>
                  </div>
                  <StatusBadge status={client.status} />
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <p className="flex items-center gap-2 truncate">
                    <MailIcon size={14} className="shrink-0 text-slate-400" />
                    <span className="truncate">{client.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPinIcon size={14} className="shrink-0 text-slate-400" />
                    <span>
                      {client.location} · {client.industry}
                    </span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">Total Billed</p>
                    <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                      {formatCurrency(client.totalSpent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">Active Projects</p>
                    <p className="mt-0.5 text-sm font-bold text-sky-300">
                      {client.activeProjects}
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs">
                  <span className="truncate pr-2 text-slate-400">
                    Last contact: {formatShortDate(client.lastContact)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveClient(client)}
                    className="shrink-0 font-semibold text-sky-400 transition hover:text-sky-300"
                  >
                    View profile
                  </button>
                </div>
              </article>
            </TiltCard>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Client"
        description="Save a client to your account."
      >
        <form onSubmit={handleAddClient} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Contact Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Company
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@demo.example"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Berlin, Germany"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., FinTech"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Relationship Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {CLIENT_STATUSES.filter((s) => s !== "All").map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Latest Project
            </label>
            <input
              type="text"
              value={recentProject}
              onChange={(e) => setRecentProject(e.target.value)}
              placeholder="e.g., SaaS Analytics Refresh"
              className="glass-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <RippleButton type="submit" disabled={isPending} className="px-4 py-2 text-sm">
              {isPending ? "Saving..." : "Add Client"}
            </RippleButton>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(activeClient)}
        onClose={() => setActiveClient(null)}
        title={activeClient?.name ?? "Client Details"}
        description={activeClient?.company}
      >
        {activeClient && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white ${activeClient.avatarColor}`}
                >
                  {getInitials(activeClient.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{activeClient.industry}</p>
                  <p className="text-xs text-slate-400">{activeClient.location}</p>
                </div>
              </div>
              <StatusBadge status={activeClient.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-xs text-slate-400">Total Billed</p>
                <p className="mt-1 font-bold text-white tabular-nums">
                  {formatCurrency(activeClient.totalSpent)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-xs text-slate-400">Active Projects</p>
                <p className="mt-1 font-bold text-sky-300">
                  {activeClient.activeProjects}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Recent Engagement
              </p>
              <p className="font-semibold text-white">{activeClient.recentProject}</p>
              <p className="text-xs text-slate-400">
                Contact: {activeClient.email} · Last updated{" "}
                {formatShortDate(activeClient.lastContact)}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
