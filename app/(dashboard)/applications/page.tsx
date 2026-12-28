import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationsManager } from "@/components/applications/ApplicationsManager";

export const metadata: Metadata = {
  title: "Job Applications",
};

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading job applications…
        </div>
      }
    >
      <ApplicationsManager />
    </Suspense>
  );
}
