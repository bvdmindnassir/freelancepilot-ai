"use server";

import { revalidatePath } from "next/cache";
import { validateProfileValues } from "@/lib/profile-validation";
import { getSupabaseConfigOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { FreelancerProfileRecord, ProfileFieldErrors } from "@/types";

export interface LoadProfileResult {
  profile: FreelancerProfileRecord | null;
  error: string | null;
  migrationMissing: boolean;
}

export interface SaveProfileActionState {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: ProfileFieldErrors;
  profile: FreelancerProfileRecord | null;
  migrationMissing?: boolean;
  isNew?: boolean;
  savedAt?: string;
}

const PROFILE_COLUMNS =
  "id, user_id, full_name, professional_title, biography, skills, years_of_experience, portfolio_url, hourly_rate, country, preferred_currency, created_at, updated_at";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.toLowerCase().includes("could not find the table")) ||
    Boolean(error.message?.toLowerCase().includes("does not exist"))
  );
}

export async function loadMyProfile(): Promise<LoadProfileResult> {
  if (!getSupabaseConfigOrNull()) {
    return {
      profile: null,
      error: "Supabase is not configured. Check your environment variables.",
      migrationMissing: false,
    };
  }

  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return {
        profile: null,
        error: "You must be signed in to view your profile.",
        migrationMissing: false,
      };
    }

    const { data, error } = await supabase
      .from("freelancer_profiles")
      .select(PROFILE_COLUMNS)
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          profile: null,
          error:
            "The freelancer_profiles table has not been created in Supabase yet. Apply the SQL migration file to enable saving.",
          migrationMissing: true,
        };
      }
      return {
        profile: null,
        error: "Unable to load your profile right now. Please try again.",
        migrationMissing: false,
      };
    }

    return {
      profile: (data as FreelancerProfileRecord | null) ?? null,
      error: null,
      migrationMissing: false,
    };
  } catch {
    return {
      profile: null,
      error: "Unexpected error while loading your profile from Supabase.",
      migrationMissing: false,
    };
  }
}

export async function saveFreelancerProfileAction(
  _prevState: SaveProfileActionState,
  formData: FormData
): Promise<SaveProfileActionState> {
  if (!getSupabaseConfigOrNull()) {
    return {
      status: "error",
      message: "Supabase environment variables are missing or invalid.",
      fieldErrors: {},
      profile: _prevState.profile,
    };
  }

  const rawSkills = String(formData.get("skillsJson") ?? "[]");
  let parsedSkills: string[] = [];
  try {
    const maybeArray: unknown = JSON.parse(rawSkills);
    if (Array.isArray(maybeArray)) {
      parsedSkills = maybeArray.filter((item): item is string => typeof item === "string");
    }
  } catch {
    parsedSkills = [];
  }

  const { fieldErrors, sanitized } = validateProfileValues({
    fullName: String(formData.get("fullName") ?? ""),
    professionalTitle: String(formData.get("professionalTitle") ?? ""),
    biography: String(formData.get("biography") ?? ""),
    skills: parsedSkills,
    yearsOfExperienceRaw: String(formData.get("yearsOfExperience") ?? ""),
    portfolioUrl: String(formData.get("portfolioUrl") ?? ""),
    hourlyRateRaw: String(formData.get("hourlyRate") ?? ""),
    country: String(formData.get("country") ?? ""),
    preferredCurrency: String(formData.get("preferredCurrency") ?? "USD"),
  });

  if (!sanitized) {
    return {
      status: "error",
      message: "Please fix the highlighted validation errors before saving.",
      fieldErrors,
      profile: _prevState.profile,
    };
  }

  const existedBefore = Boolean(_prevState.profile);

  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return {
        status: "error",
        message: "Your session has expired. Please sign in again.",
        fieldErrors: {},
        profile: _prevState.profile,
      };
    }

    const payload = {
      user_id: userData.user.id,
      full_name: sanitized.fullName,
      professional_title: sanitized.professionalTitle,
      biography: sanitized.biography,
      skills: sanitized.skills,
      years_of_experience: sanitized.yearsOfExperience,
      portfolio_url: sanitized.portfolioUrl || null,
      hourly_rate: sanitized.hourlyRate,
      country: sanitized.country,
      preferred_currency: sanitized.preferredCurrency,
    };

    const { data, error } = await supabase
      .from("freelancer_profiles")
      .upsert(payload, { onConflict: "user_id" })
      .select(PROFILE_COLUMNS)
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          status: "error",
          message:
            "The freelancer_profiles table does not exist yet. Run the SQL migration in Supabase SQL Editor and try again.",
          fieldErrors: {},
          profile: _prevState.profile,
          migrationMissing: true,
        };
      }
      if (error.code === "23514") {
        return {
          status: "error",
          message:
            "One or more fields violated database validation rules. Please check your URL, currency, rate, and experience values.",
          fieldErrors: {},
          profile: _prevState.profile,
        };
      }
      if (error.code === "42501") {
        return {
          status: "error",
          message:
            "Permission denied by Row Level Security policy. Confirm the migration policies were applied in Supabase.",
          fieldErrors: {},
          profile: _prevState.profile,
        };
      }
      return {
        status: "error",
        message: "Unable to save your profile right now. Please try again.",
        fieldErrors: {},
        profile: _prevState.profile,
      };
    }

    revalidatePath("/profile");

    const savedProfile = data as FreelancerProfileRecord;
    return {
      status: "success",
      message: existedBefore
        ? "Your freelancer profile has been updated."
        : "Your freelancer profile has been created and saved!",
      fieldErrors: {},
      profile: savedProfile,
      migrationMissing: false,
      isNew: !existedBefore,
      savedAt: savedProfile.updated_at,
    };
  } catch {
    return {
      status: "error",
      message: "Unexpected error while saving your profile. Please try again.",
      fieldErrors: {},
      profile: _prevState.profile,
    };
  }
}
