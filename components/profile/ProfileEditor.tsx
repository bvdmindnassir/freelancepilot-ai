"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState, useState, type KeyboardEvent } from "react";
import {
  saveFreelancerProfileAction,
  type SaveProfileActionState,
} from "@/app/(dashboard)/profile/actions";
import {
  AlertCircleIcon,
  BriefcaseIcon,
  CheckIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PlusIcon,
  ShieldIcon,
  SpinnerIcon,
  XIcon,
} from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";
import { TiltCard } from "@/components/ui/TiltCard";
import type { AuthUser } from "@/lib/auth";
import {
  calculateProfileCompletion,
  formatHourlyRate,
  MAX_SKILL_LENGTH,
  MAX_SKILLS,
  recordToFormValues,
  SUPPORTED_CURRENCIES,
} from "@/lib/profile-validation";
import type { CurrencyCode, FreelancerProfileRecord, ProfileFormValues } from "@/types";

interface ProfileEditorProps {
  user: AuthUser;
  initialProfile: FreelancerProfileRecord | null;
  initialError: string | null;
  initialMigrationMissing: boolean;
}

function formatUpdatedAt(isoString: string | undefined): string {
  if (!isoString) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return "";
  }
}

export function ProfileEditor({
  user,
  initialProfile,
  initialError,
  initialMigrationMissing,
}: ProfileEditorProps) {
  const defaultValues: ProfileFormValues = initialProfile
    ? recordToFormValues(initialProfile)
    : {
        fullName: user.fullName,
        professionalTitle: "",
        biography: "",
        skills: [],
        yearsOfExperience: 0,
        portfolioUrl: "",
        hourlyRate: 0,
        country: "",
        preferredCurrency: "USD",
      };

  const initialActionState: SaveProfileActionState = {
    status: "idle",
    message: null,
    fieldErrors: {},
    profile: initialProfile,
    migrationMissing: initialMigrationMissing,
    savedAt: initialProfile?.updated_at,
  };

  const [state, formAction, isPending] = useActionState(
    saveFreelancerProfileAction,
    initialActionState
  );

  // Controlled fields so the 3D live preview card updates instantaneously as you type
  const [fullName, setFullName] = useState(defaultValues.fullName);
  const [professionalTitle, setProfessionalTitle] = useState(
    defaultValues.professionalTitle
  );
  const [biography, setBiography] = useState(defaultValues.biography);
  const [skills, setSkills] = useState<string[]>(defaultValues.skills);
  const [yearsRaw, setYearsRaw] = useState(String(defaultValues.yearsOfExperience));
  const [portfolioUrl, setPortfolioUrl] = useState(defaultValues.portfolioUrl);
  const [hourlyRateRaw, setHourlyRateRaw] = useState(String(defaultValues.hourlyRate));
  const [country, setCountry] = useState(defaultValues.country);
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>(
    defaultValues.preferredCurrency
  );

  const [newSkill, setNewSkill] = useState("");
  const [skillError, setSkillError] = useState<string | null>(null);
  const [dismissedSavedAt, setDismissedSavedAt] = useState<string | null>(null);

  const activeRecord = state.profile;
  const hasSavedProfile = Boolean(activeRecord);
  const migrationMissing = Boolean(state.migrationMissing || initialMigrationMissing);

  const showSuccessToast =
    state.status === "success" &&
    Boolean(state.message) &&
    state.savedAt !== dismissedSavedAt;

  const parsedYears = Number(yearsRaw);
  const parsedRate = Number(hourlyRateRaw);

  const currentValues: ProfileFormValues = {
    fullName,
    professionalTitle,
    biography,
    skills,
    yearsOfExperience: Number.isFinite(parsedYears) ? parsedYears : 0,
    portfolioUrl,
    hourlyRate: Number.isFinite(parsedRate) && parsedRate >= 0 ? parsedRate : 0,
    country,
    preferredCurrency,
  };

  const completion = calculateProfileCompletion(currentValues);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || user.initials;

  function handleAddSkill() {
    const entries = newSkill
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (entries.length === 0) return;

    let updated = [...skills];
    for (const entry of entries) {
      if (entry.length > MAX_SKILL_LENGTH) {
        setSkillError(`Each skill must be ${MAX_SKILL_LENGTH} characters or fewer.`);
        return;
      }
      if (updated.some((s) => s.toLowerCase() === entry.toLowerCase())) {
        continue;
      }
      if (updated.length >= MAX_SKILLS) {
        setSkillError(`You can add up to ${MAX_SKILLS} skills.`);
        return;
      }
      updated = [...updated, entry];
    }

    setSkills(updated);
    setNewSkill("");
    setSkillError(null);
  }

  function handleSkillKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      handleAddSkill();
    }
  }

  function handleRemoveSkill(skillToRemove: string) {
    setSkills((prev) => prev.filter((item) => item !== skillToRemove));
    setSkillError(null);
  }

  function handleRevertToSaved() {
    const source = activeRecord ? recordToFormValues(activeRecord) : defaultValues;
    setFullName(source.fullName);
    setProfessionalTitle(source.professionalTitle);
    setBiography(source.biography);
    setSkills(source.skills);
    setYearsRaw(String(source.yearsOfExperience));
    setPortfolioUrl(source.portfolioUrl);
    setHourlyRateRaw(String(source.hourlyRate));
    setCountry(source.country);
    setPreferredCurrency(source.preferredCurrency);
    setNewSkill("");
    setSkillError(null);
  }

  const safePortfolioHref = (() => {
    const trimmed = portfolioUrl.trim();
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  })();

  const fieldErrors = state.fieldErrors;

  return (
    <div className="space-y-6">
      <PageHeader
        badge={hasSavedProfile ? "Supabase Synced Profile" : "Profile Setup"}
        title="Freelancer Profile"
        description="Create and maintain your personal freelancer profile saved securely in Supabase with Row Level Security."
      />

      {/* Floating success toast notification */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200 shadow-[0_12px_36px_-12px_rgba(16,185,129,0.45)] backdrop-blur-xl"
          >
            <span className="flex items-center gap-2.5 font-medium">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/25 text-emerald-300">
                <CheckIcon size={14} />
              </span>
              {state.message}
            </span>
            <button
              type="button"
              onClick={() => setDismissedSavedAt(state.savedAt ?? null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-emerald-300/80 transition hover:bg-emerald-500/20 hover:text-emerald-100"
            >
              <XIcon size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial load error or migration setup banner */}
      {initialError && state.status !== "error" && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-xs leading-relaxed backdrop-blur-md sm:text-sm ${
            migrationMissing
              ? "border-amber-400/30 bg-amber-500/12 text-amber-100"
              : "border-rose-400/30 bg-rose-500/12 text-rose-200"
          }`}
        >
          <AlertCircleIcon
            size={18}
            className={`mt-0.5 shrink-0 ${
              migrationMissing ? "text-amber-300" : "text-rose-400"
            }`}
          />
          <div>
            <p className="font-semibold">
              {migrationMissing ? "Database Migration Required" : "Could not load profile"}
            </p>
            <p className="mt-0.5 opacity-90">{initialError}</p>
            {migrationMissing && (
              <p className="mt-1.5 font-mono text-[11px] text-amber-200/90">
                Run: supabase/migrations/20261229000000_create_freelancer_profiles.sql
                in Supabase Dashboard → SQL Editor.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Save error alert */}
      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/12 px-4 py-3.5 text-xs leading-relaxed text-rose-200 backdrop-blur-md sm:text-sm"
        >
          <AlertCircleIcon size={18} className="mt-0.5 shrink-0 text-rose-400" />
          <p>{state.message}</p>
        </div>
      )}

      {/* First-time setup callout when no profile row exists yet */}
      {!hasSavedProfile && !migrationMissing && !initialError && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-400/25 bg-blue-500/10 px-4 py-3 text-xs leading-relaxed text-blue-100 backdrop-blur-md sm:items-center sm:text-sm">
          <ShieldIcon size={17} className="mt-0.5 shrink-0 text-cyan-300 sm:mt-0" />
          <p>
            Welcome! Complete your details below and click{" "}
            <strong className="text-white">Create Profile</strong> to store your private
            record in Supabase. Only your account can access it.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live 3D Glass Preview Card */}
        <aside className="space-y-6 xl:col-span-4">
          <TiltCard
            maxTilt={5}
            glowColor="rgba(139, 92, 246, 0.26)"
            className="card-surface overflow-hidden"
          >
            <div className="h-24 bg-gradient-to-r from-blue-600/80 via-indigo-600/80 to-violet-600/80" />
            <div className="px-6 pb-6">
              <div className="-mt-11 flex items-end justify-between gap-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-[#0c1633] bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.75)]">
                  {initials}
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap backdrop-blur-sm ${
                    hasSavedProfile
                      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                      : "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/30"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hasSavedProfile
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                        : "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]"
                    }`}
                  />
                  {hasSavedProfile ? "Saved" : "Draft"}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">
                {fullName.trim() || "Your Name"}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-gradient">
                {professionalTitle.trim() || "Add your professional title"}
              </p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-300">
                <p className="flex items-center gap-2">
                  <MailIcon size={15} className="shrink-0 text-slate-400" />
                  <span className="truncate">{user.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPinIcon size={15} className="shrink-0 text-slate-400" />
                  <span>{country.trim() || "Country not set"}</span>
                </p>
                <p className="flex items-center gap-2">
                  <BriefcaseIcon size={15} className="shrink-0 text-slate-400" />
                  <span>
                    {currentValues.yearsOfExperience}{" "}
                    {currentValues.yearsOfExperience === 1 ? "year" : "years"} of
                    experience
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <GlobeIcon size={15} className="shrink-0 text-slate-400" />
                  {safePortfolioHref ? (
                    <a
                      href={safePortfolioHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-sky-400 transition hover:text-sky-300 hover:underline"
                    >
                      {safePortfolioHref.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    <span className="text-slate-500">Portfolio URL not set</span>
                  )}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] p-3 text-center">
                <div>
                  <p className="text-base font-bold text-white tabular-nums">
                    {formatHourlyRate(currentValues.hourlyRate, preferredCurrency)}
                  </p>
                  <p className="text-[11px] text-slate-400">Hourly Rate</p>
                </div>
                <div className="border-l border-white/10">
                  <p className="text-base font-bold text-sky-300 tabular-nums">
                    {skills.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Skills Added</p>
                </div>
              </div>

              {/* Completion progress bar */}
              <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300">Profile Completeness</span>
                  <span className="font-bold text-gradient">{completion}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={false}
                    animate={{ width: `${completion}%` }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
                  />
                </div>
              </div>

              {biography.trim() && (
                <p className="mt-4 line-clamp-4 text-xs leading-relaxed text-slate-300/90">
                  {biography}
                </p>
              )}

              {activeRecord?.updated_at && (
                <p className="mt-4 border-t border-white/[0.08] pt-3 text-[11px] text-slate-400">
                  Last saved: {formatUpdatedAt(activeRecord.updated_at)}
                </p>
              )}
            </div>
          </TiltCard>

          <div className="card-surface p-5">
            <div className="flex items-center gap-2">
              <ShieldIcon size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Private & Protected</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Your profile row is linked directly to your authenticated Supabase user ID
              and enforced by PostgreSQL Row Level Security (RLS), so no other user can
              read or edit your record.
            </p>
          </div>
        </aside>

        {/* Editable Profile Form */}
        <form
          action={formAction}
          noValidate
          className="card-surface space-y-6 p-5 sm:p-6 xl:col-span-8"
        >
          <input type="hidden" name="skillsJson" value={JSON.stringify(skills)} />

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Profile Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                All fields below save directly to your `freelancer_profiles` table in Supabase.
              </p>
            </div>
            {hasSavedProfile && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <CheckIcon size={13} />
                Synced with Supabase
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="profile-full-name"
                name="fullName"
                type="text"
                required
                disabled={isPending}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Alex Rivera"
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.fullName ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.fullName && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-title"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Professional Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="profile-title"
                name="professionalTitle"
                type="text"
                required
                disabled={isPending}
                value={professionalTitle}
                onChange={(e) => setProfessionalTitle(e.target.value)}
                placeholder="e.g., Senior Full-Stack Engineer"
                aria-invalid={Boolean(fieldErrors.professionalTitle)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.professionalTitle ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.professionalTitle && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.professionalTitle}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="profile-years"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Years of Experience <span className="text-rose-400">*</span>
              </label>
              <input
                id="profile-years"
                name="yearsOfExperience"
                type="number"
                min={0}
                max={70}
                step={1}
                required
                disabled={isPending}
                value={yearsRaw}
                onChange={(e) => setYearsRaw(e.target.value)}
                aria-invalid={Boolean(fieldErrors.yearsOfExperience)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.yearsOfExperience ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.yearsOfExperience && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.yearsOfExperience}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-rate"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Hourly Rate <span className="text-rose-400">*</span>
              </label>
              <input
                id="profile-rate"
                name="hourlyRate"
                type="number"
                min={0}
                max={100000}
                step="0.01"
                required
                disabled={isPending}
                value={hourlyRateRaw}
                onChange={(e) => setHourlyRateRaw(e.target.value)}
                aria-invalid={Boolean(fieldErrors.hourlyRate)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.hourlyRate ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.hourlyRate && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.hourlyRate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-currency"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Preferred Currency <span className="text-rose-400">*</span>
              </label>
              <select
                id="profile-currency"
                name="preferredCurrency"
                disabled={isPending}
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value as CurrencyCode)}
                aria-invalid={Boolean(fieldErrors.preferredCurrency)}
                className={`glass-input w-full px-3 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.preferredCurrency ? "!border-rose-400/70" : ""
                }`}
              >
                {SUPPORTED_CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
              {fieldErrors.preferredCurrency && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.preferredCurrency}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-country"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Country <span className="text-rose-400">*</span>
              </label>
              <input
                id="profile-country"
                name="country"
                type="text"
                required
                disabled={isPending}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g., United Kingdom"
                aria-invalid={Boolean(fieldErrors.country)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.country ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.country && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.country}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-portfolio"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Portfolio URL
              </label>
              <input
                id="profile-portfolio"
                name="portfolioUrl"
                type="url"
                disabled={isPending}
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.com"
                aria-invalid={Boolean(fieldErrors.portfolioUrl)}
                className={`glass-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60 ${
                  fieldErrors.portfolioUrl ? "!border-rose-400/70" : ""
                }`}
              />
              {fieldErrors.portfolioUrl && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.portfolioUrl}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-slate-300"
              >
                Biography
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {biography.length} / 2000
              </span>
            </div>
            <textarea
              id="profile-bio"
              name="biography"
              rows={4}
              maxLength={2000}
              disabled={isPending}
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              placeholder="Summarize your background, specialties, and the types of client projects you excel at…"
              aria-invalid={Boolean(fieldErrors.biography)}
              className={`glass-input w-full resize-none px-3.5 py-2.5 text-sm leading-relaxed disabled:opacity-60 ${
                fieldErrors.biography ? "!border-rose-400/70" : ""
              }`}
            />
            {fieldErrors.biography && (
              <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.biography}</p>
            )}
          </div>

          {/* Skills editor */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="profile-skill-input"
                className="block text-xs font-semibold text-slate-300"
              >
                Skills & Technologies
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {skills.length} / {MAX_SKILLS}
              </span>
            </div>

            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200"
                  >
                    {skill}
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 text-blue-300 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                    >
                      <XIcon size={12} />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No skills added yet. Add skills below separated by Enter or commas.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                id="profile-skill-input"
                type="text"
                disabled={isPending}
                value={newSkill}
                onChange={(e) => {
                  setNewSkill(e.target.value);
                  if (skillError) setSkillError(null);
                }}
                onKeyDown={handleSkillKeyDown}
                placeholder="Add a skill (e.g., Next.js, TypeScript)"
                className="glass-input w-full max-w-xs px-3.5 py-2 text-sm disabled:opacity-60"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white disabled:opacity-50"
              >
                <PlusIcon size={14} />
                Add Skill
              </button>
            </div>
            {(skillError || fieldErrors.skills) && (
              <p className="mt-1.5 text-xs text-rose-300">
                {skillError ?? fieldErrors.skills}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              disabled={isPending}
              onClick={handleRevertToSaved}
              className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
            >
              {hasSavedProfile ? "Revert Changes" : "Clear Form"}
            </button>
            <RippleButton
              type="submit"
              disabled={isPending}
              className="min-w-[160px] px-5 py-2.5 text-sm"
            >
              {isPending ? (
                <>
                  <SpinnerIcon size={16} />
                  Saving…
                </>
              ) : hasSavedProfile ? (
                "Save Changes"
              ) : (
                "Create Profile"
              )}
            </RippleButton>
          </div>
        </form>
      </div>
    </div>
  );
}
