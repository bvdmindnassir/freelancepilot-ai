"use client";

import { useState, type FormEvent } from "react";
import { DemoBanner } from "@/components/ui/DemoBanner";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  SparklesIcon,
} from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatShortDate, INITIAL_PROPOSAL_DRAFTS } from "@/lib/demo-data";
import type { ProposalDraft, ProposalTone } from "@/types";

const TONES: ProposalTone[] = ["Professional", "Persuasive", "Concise", "Technical"];

function buildDemoProposal(params: {
  jobTitle: string;
  clientName: string;
  scope: string;
  skills: string;
  rate: string;
  timeline: string;
  tone: ProposalTone;
  variation: number;
}): string {
  const firstName = params.clientName.trim().split(" ")[0] || "there";
  const skillList = params.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const formattedSkills =
    skillList.length > 0 ? skillList.join(", ") : "Next.js, TypeScript, and Tailwind CSS";
  const scopeSummary =
    params.scope.trim() ||
    "delivering a polished, responsive, production-ready frontend experience tailored to your product goals";

  if (params.tone === "Concise") {
    return `Hi ${firstName},\n\nI'd love to support you on "${params.jobTitle}". With hands-on experience in ${formattedSkills}, I can move quickly on ${scopeSummary}.\n\n• Proposed Investment: ${params.rate}\n• Estimated Timeline: ${params.timeline}\n• Deliverables: Clean TypeScript code, responsive UI across desktop and mobile, and clear handoff docs.\n\nIf this aligns with your goals, I'm available for a quick 15-minute alignment call this week.\n\nBest,\nAlex Rivera`;
  }

  if (params.tone === "Technical") {
    return `Hi ${firstName},\n\nI reviewed the technical scope for "${params.jobTitle}" and would approach it with an emphasis on maintainability, type safety, and predictable performance.\n\nTechnical Execution Plan:\n1. Architecture & Tokens — Structure modular components with ${formattedSkills} and strict TypeScript interfaces.\n2. Core Implementation — Build out ${scopeSummary} with clean state boundaries and accessible interactive controls.\n3. Verification & Handoff — Validate responsive breakpoints, run lint/type checks, and document setup steps for your team.\n\nCommercials: ${params.rate} · Target Delivery: ${params.timeline}.\n\nLet me know if you'd like to review an architecture breakdown before kickoff.\n\nRegards,\nAlex Rivera`;
  }

  if (params.tone === "Persuasive") {
    const opener =
      params.variation % 2 === 0
        ? `Strong execution on "${params.jobTitle}" can turn your roadmap vision into measurable customer value faster.`
        : `Projects like "${params.jobTitle}" thrive when product design intuition and clean engineering sit under one roof.`;
    return `Hi ${firstName},\n\n${opener} Over the past 7+ years, I have helped SaaS teams launch high-converting interfaces powered by ${formattedSkills}.\n\nHow I'll help you succeed:\n• Focus squarely on ${scopeSummary}\n• Deliver polished, mobile-ready UI with zero bloated dependencies\n• Communicate proactively with weekly milestone previews so there are no surprises\n\nInvestment: ${params.rate} | Timeline: ${params.timeline}\n\nI'd be excited to share a brief walkthrough of relevant past work and align on your top launch priorities. Shall we schedule a short intro call?\n\nWarm regards,\nAlex Rivera`;
  }

  return `Hi ${firstName},\n\nThank you for posting "${params.jobTitle}". I specialize in ${formattedSkills} and would be glad to help you accomplish ${scopeSummary}.\n\nProposed Plan:\n• Discovery & Alignment: Confirm scope priorities, visual direction, and milestone criteria.\n• Build & Iterate: Implement modular, reusable components with regular review checkpoints.\n• Quality Assurance: Test desktop and mobile responsiveness, accessibility, and code cleanliness before delivery.\n\nProposed Rate: ${params.rate}\nEstimated Timeline: ${params.timeline}\n\nPlease let me know if you have any questions or would like to arrange a brief call to discuss next steps.\n\nBest regards,\nAlex Rivera`;
}

export function ProposalGenerator() {
  const [jobTitle, setJobTitle] = useState("Senior Next.js SaaS Dashboard Build");
  const [clientName, setClientName] = useState("Elena Rostova");
  const [scope, setScope] = useState(
    "building an analytics dashboard with dark navy navigation, earnings charts, and client management workflows"
  );
  const [skills, setSkills] = useState("Next.js, TypeScript, Tailwind CSS, Recharts");
  const [rate, setRate] = useState("$8,500 fixed");
  const [timeline, setTimeline] = useState("5 weeks");
  const [tone, setTone] = useState<ProposalTone>("Professional");
  const [variation, setVariation] = useState(0);

  const [generatedText, setGeneratedText] = useState(() =>
    buildDemoProposal({
      jobTitle: "Senior Next.js SaaS Dashboard Build",
      clientName: "Elena Rostova",
      scope:
        "building an analytics dashboard with dark navy navigation, earnings charts, and client management workflows",
      skills: "Next.js, TypeScript, Tailwind CSS, Recharts",
      rate: "$8,500 fixed",
      timeline: "5 weeks",
      tone: "Professional",
      variation: 0,
    })
  );

  const [drafts, setDrafts] = useState<ProposalDraft[]>(INITIAL_PROPOSAL_DRAFTS);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [generating, setGenerating] = useState(false);

  function handleGenerate(event: FormEvent) {
    event.preventDefault();
    setGenerating(true);
    const nextVariation = variation + 1;
    setVariation(nextVariation);
    window.setTimeout(() => {
      setGeneratedText(
        buildDemoProposal({
          jobTitle,
          clientName,
          scope,
          skills,
          rate,
          timeline,
          tone,
          variation: nextVariation,
        })
      );
      setGenerating(false);
      setSavedNotice(false);
    }, 320);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    const blob = new Blob([generatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${jobTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "proposal"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleSaveDraft() {
    const newDraft: ProposalDraft = {
      id: `prop-${Date.now()}`,
      jobTitle: jobTitle.trim() || "Untitled Proposal",
      clientName: clientName.trim() || "Prospective Client",
      tone,
      rate,
      timeline,
      createdAt: "2026-12-28",
      content: generatedText,
    };
    setDrafts((prev) => [newDraft, ...prev]);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  }

  function handleLoadDraft(draft: ProposalDraft) {
    setJobTitle(draft.jobTitle);
    setClientName(draft.clientName);
    setTone(draft.tone);
    setRate(draft.rate);
    setTimeline(draft.timeline);
    setGeneratedText(draft.content);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Local Template Demo"
        title="AI Proposal Generator"
        description="Compose structured, client-ready freelance proposals tailored by tone, rate, and scope. Phase 1 uses a local template engine — no paid AI API is called."
      />

      <DemoBanner text="Proposal generation runs locally using reusable demo templates. Connect your preferred AI provider in Phase 2." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form controls */}
        <form
          onSubmit={handleGenerate}
          className="card-surface space-y-5 p-5 sm:p-6 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Proposal Brief</h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              Demo Engine
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Job Title
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Client Name
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Project Scope & Goals
              </label>
              <textarea
                rows={3}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Key Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Proposed Rate
                </label>
                <input
                  type="text"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Estimated Timeline
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Writing Tone
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TONES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTone(option)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      tone === option
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50/60"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-70"
          >
            <SparklesIcon size={17} />
            {generating ? "Drafting proposal…" : "Generate Demo Proposal"}
          </button>
        </form>

        {/* Live editable preview */}
        <section className="card-surface flex flex-col p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Generated Proposal Preview</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Editable draft · {tone} tone · {generatedText.split(/\s+/).filter(Boolean).length} words
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                {copied ? <CheckIcon size={14} className="text-emerald-600" /> : <CopyIcon size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <DownloadIcon size={14} />
                Export .txt
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                {savedNotice ? <CheckIcon size={14} className="text-emerald-300" /> : <FileTextIcon size={14} />}
                {savedNotice ? "Saved Draft" : "Save Draft"}
              </button>
            </div>
          </div>

          <textarea
            value={generatedText}
            onChange={(e) => setGeneratedText(e.target.value)}
            aria-label="Editable proposal draft"
            className="mt-4 min-h-[340px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Tip: Edit directly above before copying or saving to drafts.</span>
            <span>Client-side demo state (resets on refresh)</span>
          </div>
        </section>
      </div>

      {/* Saved drafts */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Saved Drafts</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Click any demonstration draft to load it into the editor
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {drafts.length} drafts
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {drafts.map((draft) => (
            <button
              key={draft.id}
              type="button"
              onClick={() => handleLoadDraft(draft)}
              className="group rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                  {draft.jobTitle}
                </p>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                  {draft.tone}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {draft.clientName} · {draft.rate} · {draft.timeline}
              </p>
              <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                {draft.content}
              </p>
              <p className="mt-3 text-[11px] font-medium text-slate-400">
                Saved {formatShortDate(draft.createdAt)}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
