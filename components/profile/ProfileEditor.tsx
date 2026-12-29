"use client";

import { useState, type FormEvent } from "react";
import { DemoBanner } from "@/components/ui/DemoBanner";
import {
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PlusIcon,
  XIcon,
} from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { RippleButton } from "@/components/ui/RippleButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { INITIAL_PROFILE, PORTFOLIO_ITEMS } from "@/lib/demo-data";
import type { FreelancerProfile } from "@/types";

export function ProfileEditor() {
  const [profile, setProfile] = useState<FreelancerProfile>(INITIAL_PROFILE);
  const [newSkill, setNewSkill] = useState("");
  const [savedToast, setSavedToast] = useState(false);

  function handleSave(event: FormEvent) {
    event.preventDefault();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  }

  function handleAddSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkill("");
      return;
    }
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkill("");
  }

  function handleRemoveSkill(skill: string) {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  }

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Public Identity"
        title="Freelancer Profile"
        description="Showcase your expertise, hourly rate, availability, and portfolio highlights."
      />

      <DemoBanner text="Changes made to this demonstration profile stay in browser memory for the current session." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside className="space-y-6 xl:col-span-4">
          <TiltCard maxTilt={5} glowColor="rgba(139, 92, 246, 0.25)" className="card-surface overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-blue-600/80 via-indigo-600/80 to-violet-600/80" />
            <div className="px-6 pb-6">
              <div className="-mt-11 flex items-end justify-between gap-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-[#0c1633] bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.75)]">
                  {initials || "FP"}
                </div>
                <StatusBadge status={profile.availability} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">{profile.fullName}</h2>
              <p className="mt-0.5 text-sm font-medium text-gradient">{profile.title}</p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-300">
                <p className="flex items-center gap-2">
                  <MailIcon size={15} className="text-slate-400" />
                  <span className="truncate">{profile.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPinIcon size={15} className="text-slate-400" />
                  <span>{profile.location}</span>
                </p>
                <p className="flex items-center gap-2">
                  <ClockIcon size={15} className="text-slate-400" />
                  <span>Avg response: {profile.responseTime}</span>
                </p>
                <p className="flex items-center gap-2">
                  <GlobeIcon size={15} className="text-slate-400" />
                  <span className="truncate">{profile.website}</span>
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] p-3 text-center">
                <div>
                  <p className="text-base font-bold text-white tabular-nums">${profile.hourlyRate}</p>
                  <p className="text-[11px] text-slate-400">Hourly</p>
                </div>
                <div className="border-x border-white/10">
                  <p className="text-base font-bold text-white tabular-nums">
                    {profile.completedProjects}
                  </p>
                  <p className="text-[11px] text-slate-400">Projects</p>
                </div>
                <div>
                  <p className="text-base font-bold text-emerald-300 tabular-nums">
                    {profile.satisfactionRate}%
                  </p>
                  <p className="text-[11px] text-slate-400">Rating</p>
                </div>
              </div>
            </div>
          </TiltCard>

          <div className="card-surface p-5">
            <h3 className="text-sm font-semibold text-white">Featured Portfolio</h3>
            <ul className="mt-3 space-y-3">
              {PORTFOLIO_ITEMS.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-blue-400/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <span className="text-[11px] font-medium text-slate-400">{item.year}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-sky-300">
                    {item.client} · {item.category}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-300/85">{item.outcome}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <form onSubmit={handleSave} className="card-surface space-y-6 p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Profile Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Keep your headline, bio, and skills sharp for proposal matching
              </p>
            </div>
            {savedToast && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckIcon size={14} />
                Changes saved locally
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Professional Title
              </label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Hourly Rate (USD)
              </label>
              <input
                type="number"
                min={0}
                value={profile.hourlyRate}
                onChange={(e) =>
                  setProfile({ ...profile, hourlyRate: Number(e.target.value) || 0 })
                }
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Availability
              </label>
              <select
                value={profile.availability}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    availability: e.target.value as FreelancerProfile["availability"],
                  })
                }
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                <option value="Available Now">Available Now</option>
                <option value="Limited Availability">Limited Availability</option>
                <option value="Booked">Booked</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Contact Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Portfolio Website
              </label>
              <input
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Professional Bio
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="glass-input w-full resize-none px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Core Skills & Technologies
            </label>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full p-0.5 text-blue-300 transition hover:bg-white/15 hover:text-white"
                  >
                    <XIcon size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add a skill (e.g., PostgreSQL)"
                className="glass-input w-full max-w-xs px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white"
              >
                <PlusIcon size={14} />
                Add
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              onClick={() => setProfile(INITIAL_PROFILE)}
              className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Reset Demo Profile
            </button>
            <RippleButton type="submit" className="px-5 py-2.5 text-sm">
              Save Changes
            </RippleButton>
          </div>
        </form>
      </div>
    </div>
  );
}
