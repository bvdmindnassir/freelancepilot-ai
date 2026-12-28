export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSupabaseConfigOrNull(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey || !isValidHttpUrl(url)) {
    return null;
  }

  return { url, publishableKey };
}

export function getSupabaseConfig(): SupabaseConfig {
  const config = getSupabaseConfigOrNull();

  if (!config) {
    throw new Error(
      "Missing or invalid Supabase environment variables. Ensure NEXT_PUBLIC_SUPABASE_URL is a valid https://<project-ref>.supabase.co URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is set in .env.local."
    );
  }

  return config;
}
