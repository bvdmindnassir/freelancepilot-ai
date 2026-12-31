import type { JobApplication } from "@/types";

type DatabaseApplication = {
  id: string;
  job_title: string;
  client_name: string;
  company: string | null;
  platform: string;
  budget: number | null;
  budget_type: string;
  applied_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
};

export function mapDatabaseApplication(
  row: DatabaseApplication
): JobApplication {
  const allowedPlatforms = [
    "Upwork",
    "Direct",
    "Toptal",
    "LinkedIn",
    "Contra",
  ] as const;

  const platform = allowedPlatforms.find(
    (value) => value === row.platform
  ) ?? "Direct";

  const allowedStatuses = [
    "Applied",
    "Proposal Sent",
    "Interviewing",
    "Accepted",
    "Declined",
  ] as const;

  const status = allowedStatuses.find((value) => value === row.status) ?? "Applied";

  return {
    id: row.id,
    jobTitle: row.job_title,
    clientName: row.client_name,
    company: row.company ?? "",
    platform,
    budget: Number(row.budget ?? 0),
    budgetType: row.budget_type === "Hourly" ? "Hourly" : "Fixed",
    appliedDate: row.applied_date ?? row.created_at,
    status,
    matchScore: 0,
    notes: row.notes ?? "",
  };
}