"use server";

import { revalidatePath } from "next/cache";
import {
  isValidWritingStyle,
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_JOB_TITLE_LENGTH,
  MAX_PROPOSAL_CONTENT_LENGTH,
} from "@/lib/proposal-validation";
import { getSupabaseConfigOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ProposalRecord, ProposalWritingStyle } from "@/types";

const PROPOSAL_COLUMNS =
  "id, user_id, job_title, job_description, proposal_content, writing_style, created_at, updated_at";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.toLowerCase().includes("could not find the table")) ||
    Boolean(error.message?.toLowerCase().includes("does not exist"))
  );
}

export interface LoadProposalsResult {
  proposals: ProposalRecord[];
  error: string | null;
  migrationMissing: boolean;
}

export async function loadProposalsHistory(): Promise<LoadProposalsResult> {
  if (!getSupabaseConfigOrNull()) {
    return {
      proposals: [],
      error: "Supabase is not configured.",
      migrationMissing: false,
    };
  }

  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return {
        proposals: [],
        error: "Please sign in to view proposal history.",
        migrationMissing: false,
      };
    }

    const { data, error } = await supabase
      .from("proposals")
      .select(PROPOSAL_COLUMNS)
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          proposals: [],
          error:
            "The proposals history table has not been created in Supabase yet. Apply the proposals SQL migration to save and view your history.",
          migrationMissing: true,
        };
      }
      return {
        proposals: [],
        error: "Could not load your saved proposals.",
        migrationMissing: false,
      };
    }

    return {
      proposals: (data as ProposalRecord[] | null) ?? [],
      error: null,
      migrationMissing: false,
    };
  } catch {
    return {
      proposals: [],
      error: "Unexpected error while loading proposal history.",
      migrationMissing: false,
    };
  }
}

export async function saveProposalAction(input: {
  id?: string | null;
  jobTitle: string;
  jobDescription: string;
  proposalContent: string;
  writingStyle: ProposalWritingStyle;
}): Promise<{
  ok: boolean;
  record?: ProposalRecord;
  error?: string;
  migrationMissing?: boolean;
}> {
  const jobTitle = input.jobTitle.trim();
  const jobDescription = input.jobDescription.trim();
  const proposalContent = input.proposalContent.trim();

  if (!jobTitle || jobTitle.length > MAX_JOB_TITLE_LENGTH) {
    return { ok: false, error: "Job title must be between 1 and 150 characters." };
  }
  if (!jobDescription || jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Job description must be between 1 and ${MAX_JOB_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters.`,
    };
  }
  if (!proposalContent || proposalContent.length > MAX_PROPOSAL_CONTENT_LENGTH) {
    return {
      ok: false,
      error: `Proposal content must be between 1 and ${MAX_PROPOSAL_CONTENT_LENGTH.toLocaleString("en-US")} characters.`,
    };
  }
  if (!isValidWritingStyle(input.writingStyle)) {
    return { ok: false, error: "Invalid writing style selected." };
  }

  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return { ok: false, error: "Your session expired. Please sign in again." };
    }

    const userId = userData.user.id;

    if (input.id) {
      const { data, error } = await supabase
        .from("proposals")
        .update({
          job_title: jobTitle,
          job_description: jobDescription,
          proposal_content: proposalContent,
          writing_style: input.writingStyle,
        })
        .eq("id", input.id)
        .eq("user_id", userId)
        .select(PROPOSAL_COLUMNS)
        .single();

      if (error) {
        if (isMissingTableError(error)) {
          return {
            ok: false,
            migrationMissing: true,
            error: "The proposals table has not been created yet. Apply the SQL migration first.",
          };
        }
        return { ok: false, error: "Unable to save edits to this proposal." };
      }

      revalidatePath("/proposals");
      return { ok: true, record: data as ProposalRecord };
    }

    const { data, error } = await supabase
      .from("proposals")
      .insert({
        user_id: userId,
        job_title: jobTitle,
        job_description: jobDescription,
        proposal_content: proposalContent,
        writing_style: input.writingStyle,
      })
      .select(PROPOSAL_COLUMNS)
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          ok: false,
          migrationMissing: true,
          error: "The proposals table has not been created yet. Apply the SQL migration first.",
        };
      }
      return { ok: false, error: "Unable to save proposal to history." };
    }

    revalidatePath("/proposals");
    return { ok: true, record: data as ProposalRecord };
  } catch {
    return { ok: false, error: "Unexpected error while saving proposal." };
  }
}

export async function deleteProposalAction(id: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (!id.trim()) {
    return { ok: false, error: "Missing proposal ID." };
  }

  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return { ok: false, error: "Please sign in to delete proposals." };
    }

    const { error } = await supabase
      .from("proposals")
      .delete()
      .eq("id", id)
      .eq("user_id", userData.user.id);

    if (error) {
      return { ok: false, error: "Could not delete this proposal." };
    }

    revalidatePath("/proposals");
    return { ok: true };
  } catch {
    return { ok: false, error: "Unexpected error while deleting proposal." };
  }
}
