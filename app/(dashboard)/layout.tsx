import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { requireUser } from "@/lib/auth";

function DashboardLoadingShell() {
  return (
    <div className="flex min-h-screen bg-[#f4f7fb]">
      <div className="hidden w-64 shrink-0 bg-[#0b132b] lg:block" />
      <div className="flex flex-1 flex-col">
        <div className="h-16 border-b border-slate-200 bg-white/90 px-6 flex items-center">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 p-6 lg:p-8">
          <div className="h-36 w-full animate-pulse rounded-2xl bg-slate-200/80" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-28 animate-pulse rounded-2xl bg-white" />
            <div className="h-28 animate-pulse rounded-2xl bg-white" />
            <div className="h-28 animate-pulse rounded-2xl bg-white" />
            <div className="h-28 animate-pulse rounded-2xl bg-white" />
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
