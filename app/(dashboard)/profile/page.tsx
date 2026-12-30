import type { Metadata } from "next";
import { Suspense } from "react";
import { loadMyProfile } from "@/app/(dashboard)/profile/actions";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Freelancer Profile",
};

function ProfileLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-5 w-36 animate-pulse rounded-full bg-white/10" />
        <div className="h-8 w-64 animate-pulse rounded-xl bg-white/10" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-white/5" />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="h-[460px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-4" />
        <div className="h-[520px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-8" />
      </div>
    </div>
  );
}

async function ProfileLoader() {
  const user = await requireUser();
  const { profile, error, migrationMissing } = await loadMyProfile();

  return (
    <ProfileEditor
      user={user}
      initialProfile={profile}
      initialError={error}
      initialMigrationMissing={migrationMissing}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoadingSkeleton />}>
      <ProfileLoader />
    </Suspense>
  );
}
