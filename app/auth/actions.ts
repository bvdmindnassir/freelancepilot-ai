"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { sanitizeRedirectPath } from "@/lib/auth";
import { getSupabaseConfigOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface AuthActionState {
  error: string | null;
  success: string | null;
  needsEmailConfirmation?: boolean;
  email?: string;
}

function getFriendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address before signing in. Check your inbox for the verification link.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (lower.includes("password should be at least")) {
    return "Password must be at least 6 characters long.";
  }
  if (lower.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (lower.includes("failed to fetch") || lower.includes("fetch failed")) {
    return "Unable to reach Supabase Auth. Verify NEXT_PUBLIC_SUPABASE_URL in .env.local uses your project base URL (without /rest/v1/).";
  }
  return message;
}

async function getOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) return origin;
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeRedirectPath(String(formData.get("next") ?? "/"));

  if (!email || !password) {
    return { error: "Please enter both your email address and password.", success: null };
  }

  if (!getSupabaseConfigOrNull()) {
    return {
      error:
        "Supabase environment variables are missing or invalid. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
      success: null,
    };
  }

  let shouldRedirect = false;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { error: getFriendlyAuthError(error.message), success: null };
    }

    shouldRedirect = true;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication failed.";
    return { error: getFriendlyAuthError(message), success: null };
  }

  if (shouldRedirect) {
    revalidatePath("/", "layout");
    redirect(nextPath);
  }

  return { error: null, success: null };
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!fullName || !email || !password || !confirmPassword) {
    return { error: "Please complete all required fields.", success: null };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long.", success: null };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", success: null };
  }

  if (!getSupabaseConfigOrNull()) {
    return {
      error:
        "Supabase environment variables are missing or invalid. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
      success: null,
    };
  }

  let shouldRedirect = false;

  try {
    const supabase = await createClient();
    const origin = await getOrigin();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      return { error: getFriendlyAuthError(error.message), success: null };
    }

    if (data.session) {
      shouldRedirect = true;
    } else {
      return {
        error: null,
        success: "Account created! Please check your email inbox to verify your account before signing in.",
        needsEmailConfirmation: true,
        email,
      };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return { error: getFriendlyAuthError(message), success: null };
  }

  if (shouldRedirect) {
    revalidatePath("/", "layout");
    redirect("/");
  }

  return { error: null, success: null };
}

export async function signOutAction(): Promise<void> {
  if (getSupabaseConfigOrNull()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/login");
}
