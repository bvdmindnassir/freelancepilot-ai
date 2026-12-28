"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { BellIcon, MenuIcon, SparklesIcon } from "@/components/ui/Icons";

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
      <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
      <p className="hidden truncate text-xs text-slate-500 sm:block">
        FreelancePilot AI · Demonstration Workspace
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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
        >
          <MenuIcon size={18} />
        </button>
        <Suspense
          fallback={<p className="text-sm font-semibold text-slate-900">FreelancePilot AI</p>}
        >
          <ActiveRouteTitle />
        </Suspense>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          Demo Data
        </span>

        {/* Notification popover */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="View notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
          >
            <BellIcon size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnreadCount(0)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="divide-y divide-slate-100">
                {DEMO_NOTIFICATIONS.map((item) => (
                  <li key={item.id} className="px-4 py-3 transition hover:bg-slate-50">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <span className="shrink-0 text-[11px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{item.body}</p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center text-[11px] text-slate-500">
                Sample activity feed · Phase 1 demo
              </div>
            </div>
          )}
        </div>

        <Link
          href="/proposals"
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 sm:text-sm"
        >
          <SparklesIcon size={15} />
          <span className="hidden sm:inline">Generate Proposal</span>
          <span className="sm:hidden">Proposal</span>
        </Link>

        <LogoutButton variant="topbar" />
      </div>
    </header>
  );
}
