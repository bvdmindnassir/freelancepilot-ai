"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { loginAction, type AuthActionState } from "@/app/auth/actions";
import {
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  SpinnerIcon,
} from "@/components/ui/Icons";
import { RippleButton } from "@/components/ui/RippleButton";

const INITIAL_STATE: AuthActionState = { error: null, success: null };

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/";
  const queryError = searchParams.get("error");

  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);

  const bannerError =
    state.error ??
    (queryError === "config"
      ? "Supabase environment variables are not configured properly. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
      : queryError === "auth_callback_failed"
        ? "We couldn't complete email verification. Please request a new link or try signing in."
        : null);

  return (
    <div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Sign in to your account
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your credentials to launch your FreelancePilot AI workspace.
        </p>
      </div>

      {bannerError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/12 px-3.5 py-3 text-xs leading-relaxed text-rose-200 backdrop-blur-sm"
        >
          <AlertCircleIcon size={16} className="mt-0.5 shrink-0 text-rose-400" />
          <span>{bannerError}</span>
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <MailIcon
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={isPending}
              placeholder="you@example.com"
              className="glass-input w-full py-2.5 pl-10 pr-3.5 text-sm disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-slate-300"
          >
            Password
          </label>
          <div className="relative">
            <LockIcon
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              disabled={isPending}
              placeholder="Enter your password"
              className="glass-input w-full py-2.5 pl-10 pr-10 text-sm disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-white"
            >
              {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            </button>
          </div>
        </div>

        <RippleButton
          type="submit"
          disabled={isPending}
          className="mt-2 w-full px-4 py-2.5 text-sm"
        >
          {isPending ? (
            <>
              <SpinnerIcon size={16} />
              Signing in…
            </>
          ) : (
            "Sign In"
          )}
        </RippleButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-sky-400 transition hover:text-sky-300"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
