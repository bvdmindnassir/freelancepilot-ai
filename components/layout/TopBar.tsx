"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { BellIcon, MenuIcon, SparklesIcon } from "@/components/ui/Icons";
import { RippleLink } from "@/components/ui/RippleButton";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/proposals": "AI Proposal Generator",
  "/applications": "Job Applications",
  "/clients": "Clients",
  "/earnings": "Earnings",
  "/profile": "Freelancer Profile",
  "/settings": "Settings",
};

const DEMO_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Interview scheduled",
    body: "Northstar Logistics confirmed discovery call for Dec 29.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Proposal accepted",
    body: "BrightCare Health approved the Patient Intake Portal scope.",
    time: "1d ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Invoice paid",
    body: "FinLedger Cloud settled invoice FP-2026-040 ($5,500).",
    time: "3d ago",
    unread: false,
  },
];

function ActiveRouteTitle() {
  const pathname = usePathname();
  const title = ROUTE_TITLES[pathname] ?? "Workspace";
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-white">{title}</p>
      <p className="hidden truncate text-xs text-slate-400 sm:block">
        FreelancePilot AI · Command Workspace
      </p>
    </div>
  );
}

export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(
    DEMO_NOTIFICATIONS.filter((n) => n.unread).length
  );
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    function handleOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#070e24]/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 transition hover:border-blue-400/40 hover:bg-white/10 lg:hidden"
        >
          <MenuIcon size={18} />
        </button>
        <Suspense
          fallback={<p className="text-sm font-semibold text-white">FreelancePilot AI</p>}
        >
          <ActiveRouteTitle />
        </Suspense>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
          Demo Data
        </span>

        {/* Notification popover */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="View notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-slate-300 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white"
          >
            <BellIcon size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)] ring-2 ring-[#070e24]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#0c1633]/95 shadow-[0_20px_60px_-14px_rgba(37,99,235,0.4)] backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-white">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnreadCount(0)}
                    className="text-xs font-medium text-sky-400 transition hover:text-sky-300"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="divide-y divide-white/[0.07]">
                {DEMO_NOTIFICATIONS.map((item) => (
                  <li key={item.id} className="px-4 py-3 transition hover:bg-white/[0.05]">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-white">{item.title}</p>
                      <span className="shrink-0 text-[11px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300/85">{item.body}</p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-white/10 bg-white/[0.03] px-4 py-2 text-center text-[11px] text-slate-400">
                Sample activity feed · Demo mode
              </div>
            </div>
          )}
        </div>

        <RippleLink
          href="/proposals"
          className="h-9 px-3.5 text-xs sm:text-sm"
        >
          <SparklesIcon size={15} />
          <span className="hidden sm:inline">Generate Proposal</span>
          <span className="sm:hidden">Proposal</span>
        </RippleLink>

        <LogoutButton variant="topbar" />
      </div>
    </header>
  );
}
