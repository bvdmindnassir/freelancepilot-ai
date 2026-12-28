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
import { StatusBadge } from "@/components/ui/StatusBadge";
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
        {/* Summary card */}
        <aside className="space-y-6 xl:col-span-4">
          <div className="card-surface overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-[#0b132b] via-[#132559] to-[#2563eb]" />
            <div className="px-6 pb-6">
              <div className="-mt-11 flex items-end justify-between gap-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-blue-600 to-sky-400 text-2xl font-bold text-white shadow-md">
                  {initials || "FP"}
                </div>
                <StatusBadge status={profile.availability} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">{profile.fullName}</h2>
              <p className="mt-0.5 text-sm font-medium text-blue-600">{profile.title}</p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-600">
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

              <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                <div>
                  <p className="text-base font-bold text-slate-900">${profile.hourlyRate}</p>
                  <p className="text-[11px] text-slate-500">Hourly</p>
                </div>
                <div className="border-x border-slate-200">
                  <p className="text-base font-bold text-slate-900">
                    {profile.completedProjects}
                  </p>
                  <p className="text-[11px] text-slate-500">Projects</p>
                </div>
                <div>
                  <p className="text-base font-bold text-emerald-600">
                    {profile.satisfactionRate}%
                  </p>
                  <p className="text-[11px] text-slate-500">Rating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio highlights */}
          <div className="card-surface p-5">
            <h3 className="text-sm font-semibold text-slate-900">Featured Portfolio</h3>
            <ul className="mt-3 space-y-3">
              {PORTFOLIO_ITEMS.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                    <span className="text-[11px] font-medium text-slate-400">{item.year}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-blue-600 font-medium">
                    {item.client} · {item.category}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600">{item.outcome}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Editable profile form */}
        <form onSubmit={handleSave} className="card-surface space-y-6 p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                Profile Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Keep your headline, bio, and skills sharp for proposal matching
              </p>
            </div>
            {savedToast && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <CheckIcon size={14} />
                Changes saved locally
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Professional Title
              </label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Hourly Rate (USD)
              </label>
              <input
                type="number"
                min={0}
                value={profile.hourlyRate}
                onChange={(e) =>
                  setProfile({ ...profile, hourlyRate: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Available Now">Available Now</option>
                <option value="Limited Availability">Limited Availability</option>
                <option value="Booked">Booked</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Contact Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Portfolio Website
              </label>
              <input
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Professional Bio
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Skills editor */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Core Skills & Technologies
            </label>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full p-0.5 text-blue-500 transition hover:bg-blue-100 hover:text-blue-900"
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
                className="w-full max-w-xs rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <PlusIcon size={14} />
                Add
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => setProfile(INITIAL_PROFILE)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Reset Demo Profile
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
