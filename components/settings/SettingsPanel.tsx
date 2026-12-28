"use client";

import { useState, type FormEvent } from "react";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { CheckIcon, ShieldIcon, SparklesIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";

type SettingsTab = "general" | "notifications" | "integrations";

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
        checked ? "bg-blue-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-5.5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export function SettingsPanel() {
  const [tab, setTab] = useState<SettingsTab>("general");
  const [savedNotice, setSavedNotice] = useState(false);

  // General preferences
  const [workspaceName, setWorkspaceName] = useState("FreelancePilot AI Workspace");
  const [currency, setCurrency] = useState("USD ($)");
  const [timezone, setTimezone] = useState("America/New_York");
  const [monthlyGoal, setMonthlyGoal] = useState("10000");

  // Notifications
  const [emailDigest, setEmailDigest] = useState(true);
  const [proposalAlerts, setProposalAlerts] = useState(true);
  const [invoiceReminders, setInvoiceReminders] = useState(true);
  const [clientMessages, setClientMessages] = useState(false);

  function handleSave(event: FormEvent) {
    event.preventDefault();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Workspace Preferences"
        title="Settings"
        description="Configure your workspace defaults, notifications, and planned Phase 2 integrations."
      />

      <DemoBanner text="Preferences are stored in local component state only. Database and AI API integrations are intentionally disabled in Phase 1." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Settings side tabs */}
        <nav className="card-surface h-fit p-2 lg:col-span-3">
          {(
            [
              { id: "general", label: "General Preferences" },
              { id: "notifications", label: "Notifications" },
              { id: "integrations", label: "Integrations (Phase 2)" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                tab === item.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main settings card */}
        <form onSubmit={handleSave} className="card-surface p-5 sm:p-6 lg:col-span-9">
          {tab === "general" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                  General Preferences
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Update display defaults for your freelancing command center
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Workspace Name
                  </label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Monthly Earnings Target ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyGoal}
                    onChange={(e) => setMonthlyGoal(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Default Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                    <option>CAD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Europe/Berlin">Europe/Berlin (CET)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                  Notification Preferences
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Choose which workspace updates you want to receive once backend delivery is enabled
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {[
                  {
                    title: "Weekly Pipeline Digest",
                    desc: "Receive a summary of applications sent, interviews, and monthly earnings.",
                    checked: emailDigest,
                    onChange: setEmailDigest,
                  },
                  {
                    title: "Proposal Status Alerts",
                    desc: "Get notified when a client views or accepts a submitted proposal.",
                    checked: proposalAlerts,
                    onChange: setProposalAlerts,
                  },
                  {
                    title: "Invoice Due Reminders",
                    desc: "Automated reminders 3 days before an invoice reaches its due date.",
                    checked: invoiceReminders,
                    onChange: setInvoiceReminders,
                  },
                  {
                    title: "Instant Client Messages",
                    desc: "Push alerts when a client leaves a comment or project update.",
                    checked: clientMessages,
                    onChange: setClientMessages,
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                    </div>
                    <ToggleSwitch
                      checked={item.checked}
                      onChange={item.onChange}
                      label={item.title}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "integrations" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                  Planned Integrations
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Intentionally disconnected during Phase 1 frontend development
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 ring-1 ring-inset ring-slate-200">
                      <ShieldIcon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Supabase (Auth & Database)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Cookie-based authentication is configured. Database table sync for applications, clients, and invoices comes next.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    Auth Configured
                  </span>
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 ring-1 ring-inset ring-slate-200">
                      <SparklesIcon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Live AI Proposal API
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Connect Gemini or another LLM provider to replace local demo templates in Phase 2.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                    Phase 2 Planned
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab !== "integrations" && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <div>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckIcon size={15} />
                    Preferences saved locally (demo mode)
                  </span>
                )}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Save Preferences
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
