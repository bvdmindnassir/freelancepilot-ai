import type { ApplicationStatus } from "@/types";

export type DatabaseApplicationStatus =
  | "Saved"
  | "Applied"
  | "Interviewing"
  | "Accepted"
  | "Rejected";

export function toDatabaseStatus(
  status: ApplicationStatus
): DatabaseApplicationStatus {
  switch (status) {
    case "Proposal Sent":
      return "Applied";

    case "Declined":
      return "Rejected";

    case "Interviewing":
      return "Interviewing";

    case "Accepted":
      return "Accepted";

    case "Applied":
    default:
      return "Applied";
  }
}

export function toApplicationStatus(
  status: DatabaseApplicationStatus
): ApplicationStatus {
  switch (status) {
    case "Saved":
      return "Applied";

    case "Rejected":
      return "Declined";

    case "Interviewing":
      return "Interviewing";

    case "Accepted":
      return "Accepted";

    case "Applied":
    default:
      return "Applied";
  }
}