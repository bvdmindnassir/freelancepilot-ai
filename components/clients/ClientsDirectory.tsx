"use client";

import { useMemo, useState, type FormEvent } from "react";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { MailIcon, MapPinIcon, PlusIcon, SearchIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatShortDate, INITIAL_CLIENTS } from "@/lib/demo-data";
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

export function ClientsDirectory() {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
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
    const newClient: Client = {
      id: `cli-${Date.now()}`,
      name: name.trim(),
      company: company.trim(),
      email: email.trim() || "contact@demo-client.example",
      location: location.trim() || "Remote",
      status,
      activeProjects: status === "Active" || status === "Retainer" ? 1 : 0,
      totalSpent: 0,
      lastContact: "2026-12-28",
      industry: industry.trim() || "Technology",
      avatarColor: "bg-blue-600",
      recentProject: recentProject.trim() || "Initial Discovery",
    };
    setClients((prev) => [newClient, ...prev]);
    setName("");
    setCompany("");
    setEmail("");
    setLocation("");
    setIndustry("");
    setRecentProject("");
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Relationship Hub"
        title="Clients"
        description="Manage active retainers, ongoing engagements, and prospective client accounts."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <PlusIcon size={16} />
            Add Client
          </button>
        }
      />

      <DemoBanner text="All client profiles, contact emails, and spend totals are placeholder demonstration records." />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-slate-500">Total Clients</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{clients.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-slate-500">Active & Retainers</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{activeCount}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-slate-500">Retainer Accounts</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{retainerCount}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-slate-500">Lifetime Client Value</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </div>

      {/* Filters */}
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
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
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Client cards */}
      {filtered.length === 0 ? (
        <div className="card-surface px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900">No clients match your search</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust the filter or add a new demonstration client.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client) => (
            <article
              key={client.id}
              className="card-surface card-surface-hover flex flex-col p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${client.avatarColor}`}
                  >
                    {getInitials(client.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-slate-900">
                      {client.name}
                    </h2>
                    <p className="truncate text-xs text-slate-500">{client.company}</p>
                  </div>
                </div>
                <StatusBadge status={client.status} />
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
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

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Total Billed</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    {formatCurrency(client.totalSpent)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Active Projects</p>
                  <p className="mt-0.5 text-sm font-bold text-blue-600">
                    {client.activeProjects}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                <span className="truncate pr-2 text-slate-500">
                  Last contact: {formatShortDate(client.lastContact)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveClient(client)}
                  className="shrink-0 font-semibold text-blue-600 transition hover:text-blue-700"
                >
                  View profile
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add client modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Client"
        description="Create a local demonstration client record."
      >
        <form onSubmit={handleAddClient} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Contact Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Company
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@demo.example"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Berlin, Germany"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., FinTech"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Relationship Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Latest Project
            </label>
            <input
              type="text"
              value={recentProject}
              onChange={(e) => setRecentProject(e.target.value)}
              placeholder="e.g., SaaS Analytics Refresh"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Add Client
            </button>
          </div>
        </form>
      </Modal>

      {/* Client detail modal */}
      <Modal
        open={Boolean(activeClient)}
        onClose={() => setActiveClient(null)}
        title={activeClient?.name ?? "Client Details"}
        description={activeClient?.company}
      >
        {activeClient && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white ${activeClient.avatarColor}`}
                >
                  {getInitials(activeClient.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{activeClient.industry}</p>
                  <p className="text-xs text-slate-500">{activeClient.location}</p>
                </div>
              </div>
              <StatusBadge status={activeClient.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Total Billed</p>
                <p className="mt-1 font-bold text-slate-900">
                  {formatCurrency(activeClient.totalSpent)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Active Projects</p>
                <p className="mt-1 font-bold text-blue-600">
                  {activeClient.activeProjects}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-100 p-4 text-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Recent Engagement
              </p>
              <p className="font-semibold text-slate-900">{activeClient.recentProject}</p>
              <p className="text-xs text-slate-500">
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
