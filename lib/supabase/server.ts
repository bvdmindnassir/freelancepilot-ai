import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./env";

export async function createClient() {
  // @supabase/auth-js calls Date.now() internally for JWT expiry and session checks.
  // With Cache Components and Partial Prefetching enabled, cookies() can resolve
  // during runtime prerendering; awaiting io() ensures Supabase auth runs only at
  // request time inside <Suspense> boundaries without disabling Next.js checks.
  await io();

  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is disallowed.
          // proxy.ts refreshes auth tokens and writes updated cookies on every request.
        }
      },
    },
  });
}
