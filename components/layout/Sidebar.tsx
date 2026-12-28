"use client";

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
  onNavigate,
}: {
  items: NavItem[];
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
              className={`group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  size={18}
                  className={
                    isActive
                      ? "shrink-0 text-white"
                      : "shrink-0 text-slate-400 transition group-hover:text-blue-400"
                  }
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/25"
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
            <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300">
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
  onNavigate,
}: {
  user?: AuthUser;
  onNavigate?: () => void;
}) {
  const displayName = user?.fullName ?? "Alex Rivera";
  const displayEmail = user?.email ?? "Demo Freelancer";
  const initials = user?.initials ?? "AR";
  return (
    <div className="flex h-full flex-col bg-[#0b132b] text-slate-100">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md shadow-blue-600/35">
            <CompassLogo size={20} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-white">
              FreelancePilot <span className="text-blue-400">AI</span>
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              Phase 1 · Workspace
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
        className="sidebar-scroll flex-1 overflow-y-auto px-3.5 py-5"
      >
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Workspace
          </p>
          <Suspense fallback={<NavLinksFallback items={PRIMARY_NAV} />}>
            <NavLinks items={PRIMARY_NAV} onNavigate={onNavigate} />
          </Suspense>
        </div>

        <div className="mt-7">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Account
          </p>
          <Suspense fallback={<NavLinksFallback items={ACCOUNT_NAV} />}>
            <NavLinks items={ACCOUNT_NAV} onNavigate={onNavigate} />
          </Suspense>
        </div>

        {/* Phase 1 status card */}
        <div className="mt-7 rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#13224a] to-[#0f1a38] p-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
            <p className="text-xs font-semibold text-blue-200">Local Demo Mode</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
            Explore every workflow with sample data. Backend sync and AI APIs are planned for Phase 2.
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
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-sky-400 text-xs font-bold text-white shadow-sm">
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
        <SidebarContent user={user} />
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
          className={`fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl transition-transform duration-250 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent user={user} onNavigate={onCloseMobile} />
        </aside>
      </div>
    </>
  );
}
