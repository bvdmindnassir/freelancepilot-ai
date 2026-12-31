"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ApplicationStatus } from "@/types";

export async function createJobApplication(data: {
  job_title: string;
  client_name: string;
  company?: string;
  platform: string;
  budget: number;
  budget_type: "Fixed" | "Hourly";
  status: ApplicationStatus;
  applied_date: string;
  notes?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("job_applications")
    .insert({
      user_id: user.id,
      job_title: data.job_title,
      client_name: data.client_name,
      company: data.company || null,
      platform: data.platform,
      budget: data.budget,
      budget_type: data.budget_type,
      status: data.status,
      applied_date: data.applied_date,
      notes: data.notes || null,
    });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/applications");

  return { success: true };
}

export async function updateJobApplicationStatus(
  id: string,
  status: ApplicationStatus
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("job_applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .single(); // fails if no row was changed

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/applications");

  return { success: true };
}
export async function getJobApplications() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      applications: [],
      error: "Not authenticated",
    };
  }

  const { data, error } = await supabase
    .from("job_applications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      success: false,
      applications: [],
      error: "Failed to load applications",
    };
  }

  return {
    success: true,
    applications: data ?? [],
    error: null,
  };
}