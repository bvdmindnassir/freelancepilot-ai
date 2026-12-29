import { Suspense, type ReactNode } from "react";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import { AppShell } from "@/components/layout/AppShell";
import { requireUser } from "@/lib/auth";

function DashboardLoadingShell() {
  return (
    <div className="relative flex min-h-screen">
      <AmbientBackground />
      <div className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-[#070e24]/85 lg:block" />
      <div className="flex flex-1 flex-col">
        <div className="flex h-16 items-center border-b border-white/[0.08] bg-[#070e24]/75 px-6 backdrop-blur-xl">
          <div className="h-4 w-44 animate-pulse rounded bg-white/10" />
        </div>
        <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 p-6 lg:p-8">
          <div className="h-36 w-full animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <AppShell user={user}>{children}</AppShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoadingShell />}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}
