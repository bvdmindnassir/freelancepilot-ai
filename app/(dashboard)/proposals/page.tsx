import type { Metadata } from "next";
import { Suspense } from "react";
import { loadMyProfile } from "@/app/(dashboard)/profile/actions";
import { loadProposalsHistory } from "@/app/(dashboard)/proposals/actions";
import { ProposalGenerator } from "@/components/proposals/ProposalGenerator";
import { hasGeminiApiKey } from "@/lib/gemini";

export const metadata: Metadata = {
  title: "AI Proposal Generator",
};

function ProposalsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-5 w-44 animate-pulse rounded-full bg-white/10" />
        <div className="h-8 w-72 animate-pulse rounded-xl bg-white/10" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-white/5" />
      </div>
      <div className="h-20 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="h-[460px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-5" />
        <div className="h-[460px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-7" />
      </div>
    </div>
  );
}

async function ProposalsLoader() {
  const [profileResult, historyResult] = await Promise.all([
    loadMyProfile(),
    loadProposalsHistory(),
  ]);

  return (
    <ProposalGenerator
      profile={profileResult.profile}
      profileError={profileResult.error}
      profileMigrationMissing={profileResult.migrationMissing}
      initialProposals={historyResult.proposals}
      historyError={historyResult.error}
      historyMigrationMissing={historyResult.migrationMissing}
      apiKeyConfigured={hasGeminiApiKey()}
    />
  );
}

export default function ProposalsPage() {
  return (
    <Suspense fallback={<ProposalsSkeleton />}>
      <ProposalsLoader />
    </Suspense>
  );
}
