"use client";

import { useState, type FormEvent } from "react";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { CheckIcon, ShieldIcon, SparklesIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";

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
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-all duration-200 ${
        checked
          ? "bg-gradient-to-r from-blue-600 to-violet-600 shadow-[0_0_14px_-2px_rgba(99,102,241,0.75)]"
          : "bg-white/15"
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

  const [workspaceName, setWorkspaceName] = useState("FreelancePilot AI Workspace");
  const [currency, setCurrency] = useState("USD ($)");
  const [timezone, setTimezone] = useState("America/New_York");
  const [monthlyGoal, setMonthlyGoal] = useState("10000");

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

      <DemoBanner text="Preferences are stored in local component state only. Database sync and live AI API integrations are planned next." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <nav className="card-surface h-fit space-y-1 p-2 lg:col-span-3">
          {(
            [
              { id: "general", label: "General Preferences" },
              { id: "notifications", label: "Notifications" },
              { id: "integrations", label: "Integrations" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                tab === item.id
                  ? "bg-gradient-to-r from-blue-600/90 to-violet-600/90 text-white shadow-[0_0_20px_-6px_rgba(99,102,241,0.75)]"
                  : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <form onSubmit={handleSave} className="card-surface p-5 sm:p-6 lg:col-span-9">
          {tab === "general" && (
            <div className="space-y-5">
              <div className="border-b border-white/[0.08] pb-4">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  General Preferences
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Update display defaults for your freelancing command center
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Workspace Name
                  </label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Monthly Earnings Target ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyGoal}
                    onChange={(e) => setMonthlyGoal(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Default Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="glass-input w-full px-3 py-2.5 text-sm"
                  >
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                    <option>CAD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="glass-input w-full px-3 py-2.5 text-sm"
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
              <div className="border-b border-white/[0.08] pb-4">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Notification Preferences
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Choose which workspace updates you want to receive once backend delivery is enabled
                </p>
              </div>

              <div className="divide-y divide-white/[0.08]">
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
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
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
              <div className="border-b border-white/[0.08] pb-4">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Integrations
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Overview of authentication and planned data/AI services
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-col gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                      <ShieldIcon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Supabase (Auth & Database)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300/85">
                        Cookie-based authentication is configured. Database table sync for applications, clients, and invoices comes next.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Auth Configured
                  </span>
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-violet-400/25 bg-violet-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
                      <SparklesIcon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Live AI Proposal API (Gemini)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300/85">
                        Server-side Google Gemini integration powers the AI Proposal Generator using GEMINI_API_KEY and your saved Freelancer Profile.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Integrated
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab !== "integrations" && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
              <div>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckIcon size={15} />
                    Preferences saved locally (demo mode)
                  </span>
                )}
              </div>
              <RippleButton type="submit" className="px-5 py-2.5 text-sm">
                Save Preferences
              </RippleButton>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
