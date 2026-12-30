import type { FreelancerProfileRecord, ProposalWritingStyle } from "@/types";

export const PROPOSAL_STYLES: readonly ProposalWritingStyle[] = [
  "Professional",
  "Friendly",
  "Confident",
  "Concise",
] as const;

export const MIN_JOB_TITLE_LENGTH = 3;
export const MAX_JOB_TITLE_LENGTH = 150;
export const MIN_JOB_DESCRIPTION_LENGTH = 30;
export const MAX_JOB_DESCRIPTION_LENGTH = 6000;
export const MAX_PROPOSAL_CONTENT_LENGTH = 8000;

const ALLOWED_STYLE_SET = new Set<string>(PROPOSAL_STYLES);

export function isValidWritingStyle(value: string): value is ProposalWritingStyle {
  return ALLOWED_STYLE_SET.has(value);
}

export interface GenerateInputErrors {
  jobTitle?: string;
  jobDescription?: string;
  writingStyle?: string;
}

export function validateGenerateInput(input: {
  jobTitle: unknown;
  jobDescription: unknown;
  writingStyle: unknown;
}): {
  errors: GenerateInputErrors;
  sanitized: {
    jobTitle: string;
    jobDescription: string;
    writingStyle: ProposalWritingStyle;
  } | null;
} {
  const errors: GenerateInputErrors = {};

  const jobTitle = typeof input.jobTitle === "string" ? input.jobTitle.trim() : "";
  const jobDescription =
    typeof input.jobDescription === "string" ? input.jobDescription.trim() : "";
  const rawStyle =
    typeof input.writingStyle === "string" ? input.writingStyle.trim() : "";

  if (!jobTitle) {
    errors.jobTitle = "Job title is required.";
  } else if (jobTitle.length < MIN_JOB_TITLE_LENGTH) {
    errors.jobTitle = `Job title must be at least ${MIN_JOB_TITLE_LENGTH} characters.`;
  } else if (jobTitle.length > MAX_JOB_TITLE_LENGTH) {
    errors.jobTitle = `Job title must be ${MAX_JOB_TITLE_LENGTH} characters or fewer.`;
  }

  if (!jobDescription) {
    errors.jobDescription = "Please paste a job description.";
  } else if (jobDescription.length < MIN_JOB_DESCRIPTION_LENGTH) {
    errors.jobDescription = `Please provide at least ${MIN_JOB_DESCRIPTION_LENGTH} characters so Gemini can tailor your proposal accurately.`;
  } else if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
    errors.jobDescription = `Job description must be ${MAX_JOB_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters or fewer.`;
  }

  if (!isValidWritingStyle(rawStyle)) {
    errors.writingStyle = "Please select one of the supported writing styles.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, sanitized: null };
  }

  return {
    errors: {},
    sanitized: {
      jobTitle,
      jobDescription,
      writingStyle: rawStyle as ProposalWritingStyle,
    },
  };
}

export function isProfileReadyForProposals(
  profile: FreelancerProfileRecord | null
): boolean {
  if (!profile) return false;
  const hasTitle = Boolean(profile.professional_title?.trim());
  const hasBio = Boolean(profile.biography?.trim());
  const hasSkills = Array.isArray(profile.skills) && profile.skills.length > 0;
  return hasTitle && (hasBio || hasSkills);
}

/**
 * Neutralize closing delimiter tags so untrusted text cannot escape prompt tags.
 */
export function escapeDelimiterTags(text: string): string {
  return text.replace(/</g, "‹").replace(/>/g, "›");
}
