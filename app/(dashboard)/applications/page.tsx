import { ManageSection } from "@/components/records/ManageSection";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ApplicationsManager } from "@/components/applications/ApplicationsManager";
import { getJobApplications } from "./actions";
import { mapDatabaseApplication } from "@/lib/application-mapper";

export const metadata: Metadata = {
  title: "Job Applications",
};

async function ApplicationsContent() {
  const result = await getJobApplications();

  if (!result.success) {
    return (
      <div className="card-surface p-6 text-sm text-red-300">
        Unable to load your job applications.
        Please refresh the page and try again.
      </div>
    );
  }

  const applications = result.applications.map(
    mapDatabaseApplication
  );

  return (
    <>
      <ApplicationsManager
      initialApplications={applications}
    />
      <ManageSection table="job_applications" />
    </>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-400">
          Loading job applications...
        </div>
      }
    >
      <ApplicationsContent />
    </Suspense>
  );
}