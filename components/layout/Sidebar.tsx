"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentType, type SVGProps } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import type { AuthUser } from "@/lib/auth";
import {
  BriefcaseIcon,
  CompassLogo,
  DashboardIcon,
  SettingsIcon,
  SparklesIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  XIcon,
} from "@/components/ui/Icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

interface NavItem {
  label: string;
  href: string;
  icon: IconComponent;
  badge?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { label: "Dashboard", href: "/", icon: DashboardIcon },
  { label: "AI Proposal Generator", href: "/proposals", icon: SparklesIcon, badge: "Demo" },
  { label: "Job Applications", href: "/applications", icon: BriefcaseIcon },
  { label: "Clients", href: "/clients", icon: UsersIcon },
  { label: "Earnings", href: "/earnings", icon: WalletIcon },
];

const ACCOUNT_NAV: NavItem[] = [
  { label: "Freelancer Profile", href: "/profile", icon: UserIcon },
  { label: "Settings", href: "/settings", icon: SettingsIcon },
];

function NavLinks({
  items,
  groupId,
  onNavigate,
}: {
  items: NavItem[];
  groupId: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={`group relative flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`sidebar-active-${groupId}`}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-blue-400/35 bg-gradient-to-r from-blue-600/80 via-indigo-600/75 to-violet-600/70 shadow-[0_0_24px_-6px_rgba(59,130,246,0.7),inset_0_1px_0_rgba(255,255,255,0.2)]"
                />
              )}
              {!isActive && (
                <span className="absolute inset-0 rounded-xl bg-white/0 transition-colors group-hover:bg-white/[0.05]" />
              )}

              <span className="relative z-10 flex min-w-0 items-center gap-3">
                <Icon
                  size={18}
                  className={
                    isActive
                      ? "shrink-0 text-white"
                      : "shrink-0 text-slate-400 transition-colors group-hover:text-sky-300"
                  }
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`relative z-10 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-400/30"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavLinksFallback({ items }: { items: NavItem[] }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400">
              <Icon size={18} className="shrink-0 text-slate-400" />
              <span className="truncate">{item.label}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarContent({
  user,
  scope,
  onNavigate,
}: {
  user?: AuthUser;
  scope: string;
  onNavigate?: () => void;
}) {
  const displayName = user?.fullName ?? "Alex Rivera";
  const displayEmail = user?.email ?? "Demo Freelancer";
  const initials = user?.initials ?? "AR";

  return (
    <div className="flex h-full flex-col border-r border-white/[0.08] bg-[#070e24]/85 text-slate-100 backdrop-blur-2xl">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-[0_0_20px_-4px_rgba(99,102,241,0.7)] transition-transform duration-200 group-hover:scale-105">
            <CompassLogo size={20} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-white">
              FreelancePilot <span className="text-gradient">AI</span>
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              Command Center
            </p>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <XIcon size={18} />
          </button>
        )}
      </div>

      {/* Navigation groups */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-3.5 py-5"
      >
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Workspace
          </p>
          <Suspense fallback={<NavLinksFallback items={PRIMARY_NAV} />}>
            <NavLinks items={PRIMARY_NAV} groupId={scope} onNavigate={onNavigate} />
          </Suspense>
        </div>

        <div className="mt-7">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Account
          </p>
          <Suspense fallback={<NavLinksFallback items={ACCOUNT_NAV} />}>
            <NavLinks items={ACCOUNT_NAV} groupId={scope} onNavigate={onNavigate} />
          </Suspense>
        </div>

        {/* Glowing workspace status card */}
        <div className="mt-7 rounded-2xl border border-violet-400/25 bg-gradient-to-br from-blue-600/15 via-indigo-600/15 to-violet-600/15 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
            <p className="text-xs font-semibold text-blue-100">AI Workspace · Demo</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300/85">
            Protected by Supabase Auth. Analytics, proposals & copilot use local sample data.
          </p>
        </div>
      </nav>

      {/* Bottom user card */}
      <div className="border-t border-white/[0.08] p-3.5">
        <Link
          href="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-white/[0.06]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-500 text-xs font-bold text-white shadow-[0_0_16px_-4px_rgba(139,92,246,0.65)]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-slate-400">{displayEmail}</p>
          </div>
        </Link>
        <LogoutButton variant="sidebar" />
      </div>
    </div>
  );
}

export function Sidebar({
  user,
  mobileOpen,
  onCloseMobile,
}: {
  user?: AuthUser;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent user={user} scope="desktop" />
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={`fixed inset-0 bg-[#030612]/70 backdrop-blur-sm transition-opacity duration-200 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl transition-transform duration-250 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent user={user} scope="mobile" onNavigate={onCloseMobile} />
        </aside>
      </div>
    </>
  );
}
