import { redirect } from "next/navigation";
import { getSupabaseConfigOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  initials: string;
}

function deriveInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "FP";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function sanitizeRedirectPath(input: string | null | undefined): string {
  if (!input || !input.startsWith("/") || input.startsWith("//")) {
    return "/";
  }
  return input;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!getSupabaseConfigOrNull()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  const email = data.user.email ?? "";
  const metadataName =
    typeof data.user.user_metadata?.full_name === "string"
      ? data.user.user_metadata.full_name.trim()
      : "";
  const fullName = metadataName || email.split("@")[0] || "Freelancer";

  return {
    id: data.user.id,
    email,
    fullName,
    initials: deriveInitials(fullName, email),
  };
}

export async function requireUser(): Promise<AuthUser> {
  if (!getSupabaseConfigOrNull()) {
    redirect("/login?error=config");
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return user;
}
