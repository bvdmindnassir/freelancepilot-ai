"use client";

import { useState, type ReactNode } from "react";
import { FloatingAssistant } from "@/components/ai/FloatingAssistant";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import type { AuthUser } from "@/lib/auth";
import { PageTransition } from "./PageTransition";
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
    <div className="relative min-h-screen text-slate-100">
      <AmbientBackground />

      <Sidebar
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopBar onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <PageTransition>{children}</PageTransition>
        </main>
        <footer className="border-t border-white/[0.08] bg-[#070e24]/50 px-4 py-4 text-center text-xs text-slate-400 backdrop-blur-md sm:flex sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>FreelancePilot AI · Authenticated Workspace</p>
          <p className="mt-1 sm:mt-0">
            Auth powered by Supabase SSR · Workspace metrics & AI assistant use demo data.
          </p>
        </footer>
      </div>

      <FloatingAssistant />
    </div>
  );
}
