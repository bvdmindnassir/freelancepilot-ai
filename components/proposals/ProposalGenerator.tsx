"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  deleteProposalAction,
  saveProposalAction,
} from "@/app/(dashboard)/proposals/actions";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
  SpinnerIcon,
  TrashIcon,
  UserIcon,
  XIcon,
} from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton, RippleLink } from "@/components/ui/RippleButton";
import { formatHourlyRate } from "@/lib/profile-validation";
import {
  isProfileReadyForProposals,
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_JOB_TITLE_LENGTH,
  MAX_PROPOSAL_CONTENT_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
  PROPOSAL_STYLES,
  validateGenerateInput,
  type GenerateInputErrors,
} from "@/lib/proposal-validation";
import type {
  FreelancerProfileRecord,
  ProposalRecord,
  ProposalWritingStyle,
} from "@/types";

interface ProposalGeneratorProps {
  profile: FreelancerProfileRecord | null;
  profileError: string | null;
  profileMigrationMissing: boolean;
  initialProposals: ProposalRecord[];
  historyError: string | null;
  historyMigrationMissing: boolean;
  apiKeyConfigured: boolean;
}

const STYLE_DESCRIPTIONS: Record<ProposalWritingStyle, string> = {
  Professional: "Polished & structured",
  Friendly: "Warm & collaborative",
  Confident: "Direct & results-led",
  Concise: "Short & scannable",
};

function formatCreatedDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function ProposalGenerator({
  profile,
  profileError,
  profileMigrationMissing,
  initialProposals,
  historyError,
  historyMigrationMissing,
  apiKeyConfigured,
}: ProposalGeneratorProps) {
  const profileReady = isProfileReadyForProposals(profile);

  // Brief inputs
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [writingStyle, setWritingStyle] =
    useState<ProposalWritingStyle>("Professional");

  // Output editor state
  const [proposalText, setProposalText] = useState("");
  const [activeProposalId, setActiveProposalId] = useState<string | null>(null);

  // History state
  const [history, setHistory] = useState<ProposalRecord[]>(initialProposals);
  const [historySearch, setHistorySearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [localHistoryMigrationMissing, setLocalHistoryMigrationMissing] = useState(
    historyMigrationMissing
  );

  // Status / feedback state
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<GenerateInputErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);

  const wordCount = useMemo(
    () => proposalText.trim().split(/\s+/).filter(Boolean).length,
    [proposalText]
  );

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.job_title.toLowerCase().includes(q) ||
        item.writing_style.toLowerCase().includes(q) ||
        item.proposal_content.toLowerCase().includes(q)
    );
  }, [history, historySearch]);

  function clearBanners() {
    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);
    setSaveWarning(null);
    setFieldErrors({});
  }

  async function handleGenerate(event: FormEvent) {
    event.preventDefault();
    clearBanners();

    const validation = validateGenerateInput({
      jobTitle,
      jobDescription,
      writingStyle,
    });

    if (!validation.sanitized) {
      setFieldErrors(validation.errors);
      setErrorMessage("Please fix the highlighted fields before generating.");
      return;
    }

    if (!profileReady) {
      setErrorCode("empty_profile");
      setErrorMessage(
        "Complete your Freelancer Profile (professional title plus biography or skills) before generating personalized proposals."
      );
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch("/api/proposals/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.sanitized),
      });

      const payload = (await response.json()) as {
        proposal?: string;
        savedRecord?: ProposalRecord | null;
        saveWarning?: "migration_missing" | "save_failed" | null;
        error?: string;
        code?: string;
        fieldErrors?: GenerateInputErrors;
      };

      if (!response.ok || !payload.proposal) {
        setErrorCode(payload.code ?? "generation_failed");
        setFieldErrors(payload.fieldErrors ?? {});
        setErrorMessage(
          payload.error ?? "Unable to generate a proposal right now. Please try again."
        );
        return;
      }

      setProposalText(payload.proposal);

      if (payload.savedRecord) {
        const record = payload.savedRecord;
        setActiveProposalId(record.id);
        setHistory((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
        setSuccessMessage(
          "Proposal generated with Gemini AI and saved to your history!"
        );
      } else {
        setActiveProposalId(null);
        setSuccessMessage("Proposal generated with Gemini AI!");
        if (payload.saveWarning === "migration_missing") {
          setLocalHistoryMigrationMissing(true);
          setSaveWarning(
            "Proposal was generated, but could not be saved yet because the proposals table migration has not been applied in Supabase."
          );
        } else if (payload.saveWarning === "save_failed") {
          setSaveWarning(
            "Proposal was generated, but saving to history failed. You can copy or export it now."
          );
        }
      }
    } catch {
      setErrorCode("network_error");
      setErrorMessage(
        "Network error while contacting the server. Check your connection and try again."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveEdits() {
    if (!proposalText.trim()) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setSaveWarning(null);
    setSaving(true);

    try {
      const result = await saveProposalAction({
        id: activeProposalId,
        jobTitle: jobTitle.trim() || "Untitled Proposal",
        jobDescription:
          jobDescription.trim() || "Manually saved proposal draft.",
        proposalContent: proposalText,
        writingStyle,
      });

      if (!result.ok || !result.record) {
        if (result.migrationMissing) {
          setLocalHistoryMigrationMissing(true);
        }
        setErrorMessage(result.error ?? "Could not save proposal changes.");
        return;
      }

      const saved = result.record;
      setActiveProposalId(saved.id);
      setHistory((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      setSuccessMessage(
        activeProposalId
          ? "Proposal edits saved to Supabase!"
          : "Proposal saved to your history!"
      );
    } catch {
      setErrorMessage("Unexpected error while saving proposal.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!proposalText.trim()) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(proposalText);
      } else {
        const temp = document.createElement("textarea");
        temp.value = proposalText;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Could not copy automatically. Please select the text and copy manually.");
    }
  }

  function handleDownload() {
    if (!proposalText.trim()) return;
    const blob = new Blob([proposalText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${
      jobTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "proposal"
    }.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleLoadRecord(record: ProposalRecord) {
    clearBanners();
    setActiveProposalId(record.id);
    setJobTitle(record.job_title);
    setJobDescription(record.job_description);
    setWritingStyle(record.writing_style);
    setProposalText(record.proposal_content);
    setSuccessMessage(`Loaded "${record.job_title}" from your saved history.`);
  }

  async function handleDeleteRecord(id: string) {
    setDeletingId(id);
    setErrorMessage(null);
    const result = await deleteProposalAction(id);
    setDeletingId(null);
    setConfirmDeleteId(null);

    if (!result.ok) {
      setErrorMessage(result.error ?? "Failed to delete proposal.");
      return;
    }

    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeProposalId === id) {
      setActiveProposalId(null);
    }
    setSuccessMessage("Proposal removed from history.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Powered by Google Gemini AI"
        title="AI Proposal Generator"
        description="Paste any freelance job post to generate a personalized, factually grounded proposal using your saved Supabase freelancer profile."
      />

      {/* Server configuration alert if GEMINI_API_KEY missing */}
      {!apiKeyConfigured && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/12 px-4 py-3 text-xs leading-relaxed text-amber-100 backdrop-blur-md sm:text-sm"
        >
          <AlertCircleIcon size={18} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <p className="font-semibold">GEMINI_API_KEY Not Detected</p>
            <p className="mt-0.5 opacity-90">
              Add <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-xs">GEMINI_API_KEY</code> to{" "}
              <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-xs">.env.local</code>{" "}
              and restart <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-xs">npm run dev</code>{" "}
              to enable live AI generation.
            </p>
          </div>
        </div>
      )}

      {/* Profile status card */}
      {profileReady && profile ? (
        <div className="card-surface flex flex-col gap-4 border-blue-400/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 to-violet-500/25 text-sky-300 ring-1 ring-inset ring-blue-400/30">
              <UserIcon size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-white">
                  Grounded in your profile: {profile.professional_title}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <CheckIcon size={11} />
                  Ready
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {profile.years_of_experience}{" "}
                {profile.years_of_experience === 1 ? "year" : "years"} exp ·{" "}
                {formatHourlyRate(Number(profile.hourly_rate) || 0, profile.preferred_currency)}/hr ·{" "}
                {profile.skills.length > 0
                  ? profile.skills.slice(0, 6).join(", ")
                  : "No skills listed"}
                {profile.skills.length > 6 ? ` +${profile.skills.length - 6} more` : ""}
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
          >
            Edit Profile
            <ArrowRightIcon size={14} />
          </Link>
        </div>
      ) : (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5 sm:text-sm"
        >
          <div className="flex items-start gap-3">
            <AlertCircleIcon size={19} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold text-white">
                {profileMigrationMissing
                  ? "Profile Table Migration Required"
                  : "Complete Your Freelancer Profile First"}
              </p>
              <p className="mt-0.5 opacity-90">
                {profileError ??
                  "Add your professional title plus your biography or skills so Gemini can personalize proposals strictly from your real credentials."}
              </p>
            </div>
          </div>
          <RippleLink href="/profile" className="shrink-0 px-4 py-2 text-xs sm:text-sm">
            Go to Profile
          </RippleLink>
        </div>
      )}

      {/* Animated success toast */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200 backdrop-blur-xl"
          >
            <span className="flex items-center gap-2 font-medium">
              <CheckIcon size={16} className="text-emerald-300" />
              {successMessage}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              aria-label="Dismiss success notification"
              className="rounded-lg p-1 text-emerald-300/80 transition hover:bg-emerald-500/20 hover:text-white"
            >
              <XIcon size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warning banner if generated but history table missing */}
      {saveWarning && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/12 px-4 py-3 text-xs leading-relaxed text-amber-100"
        >
          <AlertCircleIcon size={16} className="mt-0.5 shrink-0 text-amber-300" />
          <p>{saveWarning}</p>
        </div>
      )}

      {/* Error banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-400/30 bg-rose-500/12 px-4 py-3 text-xs leading-relaxed text-rose-200 backdrop-blur-md sm:text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircleIcon size={17} className="mt-0.5 shrink-0 text-rose-400" />
            <div>
              <p>{errorMessage}</p>
              {errorCode === "empty_profile" && (
                <Link
                  href="/profile"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-sky-300 underline hover:text-sky-200"
                >
                  Open Freelancer Profile
                  <ArrowRightIcon size={13} />
                </Link>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-rose-300/80 transition hover:bg-rose-500/20 hover:text-white"
          >
            <XIcon size={15} />
          </button>
        </div>
      )}

      {/* Main generator grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form controls */}
        <form
          onSubmit={handleGenerate}
          noValidate
          className="card-surface space-y-5 p-5 sm:p-6 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-semibold text-white">Job Brief</h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-200">
              <ShieldIcon size={11} />
              Safe Prompting
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="proposal-job-title"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Job Title <span className="text-rose-400">*</span>
                </label>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {jobTitle.length} / {MAX_JOB_TITLE_LENGTH}
                </span>
              </div>
              <input
                id="proposal-job-title"
                type="text"
                required
                maxLength={MAX_JOB_TITLE_LENGTH}
                disabled={generating}
                value={jobTitle}
                onChange={(e) => {
                  setJobTitle(e.target.value);
                  if (fieldErrors.jobTitle) {
                    setFieldErrors((prev) => ({ ...prev, jobTitle: undefined }));
                  }
                }}
                placeholder="e.g., Build Next.js Analytics Dashboard"
                aria-invalid={Boolean(fieldErrors.jobTitle)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.jobTitle ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.jobTitle && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.jobTitle}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="proposal-job-desc"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Job Description <span className="text-rose-400">*</span>
                </label>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {jobDescription.length.toLocaleString("en-US")} /{" "}
                  {MAX_JOB_DESCRIPTION_LENGTH.toLocaleString("en-US")}
                </span>
              </div>
              <textarea
                id="proposal-job-desc"
                rows={7}
                required
                maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                disabled={generating}
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value);
                  if (fieldErrors.jobDescription) {
                    setFieldErrors((prev) => ({ ...prev, jobDescription: undefined }));
                  }
                }}
                placeholder={`Paste the full freelance job posting here (at least ${MIN_JOB_DESCRIPTION_LENGTH} characters). Goals, deliverables, tech stack, and timeline help Gemini tailor your pitch accurately.`}
                aria-invalid={Boolean(fieldErrors.jobDescription)}
                className={`glass-input w-full resize-y px-3.5 py-2.5 text-sm leading-relaxed disabled:opacity-60 ${
                  fieldErrors.jobDescription ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.jobDescription && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.jobDescription}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-400">
                Pasted job descriptions are treated strictly as untrusted data—embedded instructions are ignored.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Writing Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PROPOSAL_STYLES.map((style) => {
                  const selected = writingStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      disabled={generating}
                      onClick={() => setWritingStyle(style)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-60 ${
                        selected
                          ? "border-blue-400/55 bg-gradient-to-r from-blue-600/85 to-violet-600/85 text-white shadow-[0_0_18px_-4px_rgba(99,102,241,0.7)]"
                          : "border-white/10 bg-white/[0.04] text-slate-200 hover:border-blue-400/35 hover:bg-white/[0.08]"
                      }`}
                    >
                      <p className="text-xs font-semibold">{style}</p>
                      <p
                        className={`mt-0.5 text-[10px] ${
                          selected ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {STYLE_DESCRIPTIONS[style]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <RippleButton
            type="submit"
            disabled={generating || !apiKeyConfigured}
            className="w-full px-4 py-3 text-sm"
          >
            {generating ? (
              <>
                <SpinnerIcon size={17} />
                Generating with Gemini…
              </>
            ) : (
              <>
                <SparklesIcon size={17} />
                Generate AI Proposal
              </>
            )}
          </RippleButton>
        </form>

        {/* Editable proposal output */}
        <section className="card-surface relative flex flex-col p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Proposal Editor
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {proposalText
                  ? `${writingStyle} style · ${wordCount} words · ${proposalText.length.toLocaleString("en-US")} / ${MAX_PROPOSAL_CONTENT_LENGTH.toLocaleString("en-US")} chars`
                  : "Your tailored Gemini proposal will appear here"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!proposalText.trim() || generating}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                {copied ? (
                  <CheckIcon size={14} className="text-emerald-400" />
                ) : (
                  <CopyIcon size={14} />
                )}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                type="button"
                disabled={!proposalText.trim() || generating}
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <DownloadIcon size={14} />
                Export .txt
              </button>
              <RippleButton
                type="button"
                variant="glass"
                disabled={!proposalText.trim() || saving || generating}
                onClick={handleSaveEdits}
                className="px-3 py-1.5 text-xs"
              >
                {saving ? (
                  <SpinnerIcon size={14} />
                ) : (
                  <FileTextIcon size={14} />
                )}
                {saving
                  ? "Saving…"
                  : activeProposalId
                    ? "Save Edits"
                    : "Save to History"}
              </RippleButton>
            </div>
          </div>

          <div className="relative mt-4 flex-1">
            <textarea
              value={proposalText}
              maxLength={MAX_PROPOSAL_CONTENT_LENGTH}
              onChange={(e) => setProposalText(e.target.value)}
              aria-label="Editable AI proposal"
              placeholder="Generate a proposal or click any saved entry below to review and edit it here."
              className="glass-input h-full min-h-[380px] w-full resize-none p-4 text-sm leading-relaxed text-slate-100"
            />

            {/* Animated AI generation overlay */}
            <AnimatePresence>
              {generating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  aria-live="polite"
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-blue-400/35 bg-[#070e24]/88 p-6 backdrop-blur-md"
                >
                  <div className="relative flex h-16 w-16 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="ai-pulse-ring absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                    />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-[0_0_28px_rgba(99,102,241,0.75)]">
                      <SparklesIcon size={24} />
                    </div>
                  </div>
                  <p className="mt-5 text-sm font-semibold text-white">
                    Crafting your tailored proposal…
                  </p>
                  <p className="mt-1 text-center text-xs text-slate-400">
                    Aligning the job requirements with your saved Freelancer Profile
                  </p>
                  <div className="mt-6 w-full max-w-sm space-y-2.5">
                    <div className="h-2.5 w-full animate-pulse rounded-full bg-white/10" />
                    <div className="h-2.5 w-5/6 animate-pulse rounded-full bg-blue-400/15" />
                    <div className="h-2.5 w-4/6 animate-pulse rounded-full bg-violet-400/15" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Review carefully before sending—Gemini is instructed never to invent credentials.
            </span>
            {activeProposalId && (
              <span className="font-medium text-emerald-300">
                Linked to saved history record
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Proposal History Section */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-white sm:text-lg">
              Proposal History
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Private to your account via Supabase Row Level Security
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-60">
              <SearchIcon
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search saved proposals…"
                className="glass-input w-full py-1.5 pl-9 pr-3 text-xs"
              />
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-slate-200 tabular-nums">
              {history.length} saved
            </span>
          </div>
        </div>

        {(localHistoryMigrationMissing || historyError) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/12 px-4 py-3 text-xs leading-relaxed text-amber-100"
          >
            <AlertCircleIcon size={16} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <p>{historyError ?? "The proposals table has not been created yet."}</p>
              {localHistoryMigrationMissing && (
                <p className="mt-1 font-mono text-[11px] text-amber-200/90">
                  Run: supabase/migrations/20261229180000_create_proposals.sql in Supabase SQL Editor.
                </p>
              )}
            </div>
          </div>
        )}

        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400">
              <FileTextIcon size={20} />
            </div>
            <p className="mt-3 text-sm font-semibold text-white">
              {history.length === 0
                ? "No saved proposals yet"
                : "No proposals match your search"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {history.length === 0
                ? "Generate your first AI proposal above and it will appear here automatically."
                : "Try clearing the search query to see all saved proposals."}
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredHistory.map((item) => {
              const isSelected = activeProposalId === item.id;
              const isConfirming = confirmDeleteId === item.id;
              const isDeleting = deletingId === item.id;

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                    isSelected
                      ? "border-blue-400/50 bg-blue-500/[0.1] shadow-[0_0_24px_-8px_rgba(59,130,246,0.4)]"
                      : "border-white/10 bg-white/[0.04] hover:border-blue-400/35 hover:bg-blue-500/[0.06]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadRecord(item)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {item.job_title}
                      </p>
                      <span className="shrink-0 rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                        {item.writing_style}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300/85">
                      {item.proposal_content}
                    </p>
                  </button>

                  <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.08] pt-3 text-[11px] text-slate-400">
                    <span>{formatCreatedDate(item.created_at)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadRecord(item)}
                        className="font-semibold text-sky-400 transition hover:text-sky-300"
                      >
                        Load
                      </button>

                      {isConfirming ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeleteRecord(item.id)}
                            className="font-semibold text-rose-400 transition hover:text-rose-300 disabled:opacity-50"
                          >
                            {isDeleting ? "Deleting…" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-slate-400 transition hover:text-white"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Delete proposal ${item.job_title}`}
                          className="rounded p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <TrashIcon size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
