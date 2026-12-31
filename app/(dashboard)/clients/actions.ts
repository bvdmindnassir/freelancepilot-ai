"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ClientStatus } from "@/types";

export async function createClientRecord(data: {
  name: string;
  company: string;
  email: string;
  location: string;
  industry: string;
  recent_project: string;
  status: ClientStatus;
}) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase.from("clients").insert({ ...data, user_id: auth.user.id });
  if (error) return { success: false, error: error.message };

  revalidatePath("/clients");
  return { success: true, error: null };
}
