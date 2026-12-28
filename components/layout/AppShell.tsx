"use client";

import { useState, type ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({
  children,
  user,
}: {
  children: ReactNode;
  user?: AuthUser;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <Sidebar
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopBar onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200/70 bg-white/60 px-4 py-4 text-center text-xs text-slate-500 sm:flex sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>FreelancePilot AI · Authenticated Workspace</p>
          <p className="mt-1 sm:mt-0">
            Auth powered by Supabase SSR · Workspace metrics use demonstration data.
          </p>
        </footer>
      </div>
    </div>
  );
}
