import { NextResponse, type NextRequest } from "next/server";
import {
  generateProposalWithGemini,
  hasGeminiApiKey,
  ProposalGenerationError,
} from "@/lib/gemini";
import {
  isProfileReadyForProposals,
  validateGenerateInput,
} from "@/lib/proposal-validation";
import { checkProposalRateLimit } from "@/lib/rate-limit";
import { getSupabaseConfigOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { FreelancerProfileRecord, ProposalRecord } from "@/types";

const PROFILE_COLUMNS =
  "id, user_id, full_name, professional_title, biography, skills, years_of_experience, portfolio_url, hourly_rate, country, preferred_currency, created_at, updated_at";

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

export async function POST(request: NextRequest) {
  if (!getSupabaseConfigOrNull()) {
    return NextResponse.json(
      {
        code: "config_error",
        error: "Supabase is not configured on the server.",
      },
      { status: 503 }
    );
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.json(
      {
        code: "config_error",
        error: "Unable to initialize server authentication client.",
      },
      { status: 503 }
    );
  }

  // 1. Verify authentication server-side
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return NextResponse.json(
      {
        code: "unauthorized",
        error: "Please sign in to generate AI proposals.",
      },
      { status: 401 }
    );
  }

  const userId = userData.user.id;

  // 2. Per-user rate limiting
  const rateLimit = checkProposalRateLimit(userId);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many proposal requests. Please wait ${rateLimit.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  // 3. Safely parse and validate request body
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        code: "invalid_json",
        error: "Invalid request payload. Please try submitting again.",
      },
      { status: 400 }
    );
  }

  const body =
    typeof rawBody === "object" && rawBody !== null
      ? (rawBody as Record<string, unknown>)
      : {};

  const validation = validateGenerateInput({
    jobTitle: body.jobTitle,
    jobDescription: body.jobDescription,
    writingStyle: body.writingStyle,
  });

  if (!validation.sanitized) {
    return NextResponse.json(
      {
        code: "validation_error",
        error: "Please review your job title, description, and writing style.",
        fieldErrors: validation.errors,
      },
      { status: 400 }
    );
  }

  // 4. Verify GEMINI_API_KEY exists before querying profile / running AI
  if (!hasGeminiApiKey()) {
    return NextResponse.json(
      {
        code: "missing_api_key",
        error:
          "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to .env.local and restart the dev server.",
      },
      { status: 503 }
    );
  }

  // 5. Fetch the authenticated user's saved freelancer profile
  const { data: profileData, error: profileError } = await supabase
    .from("freelancer_profiles")
    .select(PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    if (isMissingTableError(profileError)) {
      return NextResponse.json(
        {
          code: "profile_migration_missing",
          error:
            "The freelancer_profiles table has not been created yet. Apply the profile SQL migration and save your profile first.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        code: "profile_load_failed",
        error: "Could not load your freelancer profile. Please try again.",
      },
      { status: 500 }
    );
  }

  const profile = (profileData as FreelancerProfileRecord | null) ?? null;
  if (!isProfileReadyForProposals(profile)) {
    return NextResponse.json(
      {
        code: "empty_profile",
        error:
          "Complete your Freelancer Profile (professional title plus biography or skills) before generating personalized proposals.",
      },
      { status: 422 }
    );
  }

  // 6. Generate proposal strictly grounded in profile (job description treated as untrusted)
  let proposalContent: string;
  try {
    proposalContent = await generateProposalWithGemini({
      jobTitle: validation.sanitized.jobTitle,
      jobDescription: validation.sanitized.jobDescription,
      writingStyle: validation.sanitized.writingStyle,
      profile: profile as FreelancerProfileRecord,
    });
  } catch (err) {
    if (err instanceof ProposalGenerationError) {
      return NextResponse.json(
        {
          code: err.code,
          error: err.message,
        },
        { status: err.httpStatus }
      );
    }
    return NextResponse.json(
      {
        code: "generation_failed",
        error: "Failed to generate proposal. Please try again later.",
      },
      { status: 502 }
    );
  }

  // 7. Persist proposal history in Supabase scoped strictly to authenticated user.id
  let savedRecord: ProposalRecord | null = null;
  let saveWarning: "migration_missing" | "save_failed" | null = null;

  const { data: inserted, error: insertError } = await supabase
    .from("proposals")
    .insert({
      user_id: userId,
      job_title: validation.sanitized.jobTitle,
      job_description: validation.sanitized.jobDescription,
      proposal_content: proposalContent,
      writing_style: validation.sanitized.writingStyle,
    })
    .select(PROPOSAL_COLUMNS)
    .single();

  if (insertError) {
    saveWarning = isMissingTableError(insertError)
      ? "migration_missing"
      : "save_failed";
  } else {
    savedRecord = inserted as ProposalRecord;
  }

  return NextResponse.json({
    proposal: proposalContent,
    savedRecord,
    saveWarning,
  });
}
