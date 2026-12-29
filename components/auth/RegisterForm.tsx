"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction, type AuthActionState } from "@/app/auth/actions";
import {
  AlertCircleIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  SpinnerIcon,
  UserIcon,
} from "@/components/ui/Icons";
import { RippleButton, RippleLink } from "@/components/ui/RippleButton";

const INITIAL_STATE: AuthActionState = { error: null, success: null };

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);

  if (state.needsEmailConfirmation && state.success) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_-6px_rgba(52,211,153,0.6)]">
          <CheckIcon size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Check your inbox</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {state.success}
          </p>
          {state.email && (
            <p className="mt-2 text-xs font-semibold text-sky-300">{state.email}</p>
          )}
        </div>
        <RippleLink href="/login" className="w-full px-4 py-2.5 text-sm">
          Back to Sign In
        </RippleLink>
      </div>
    );
  }

  return (
    <div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Start managing proposals, clients, and earnings with FreelancePilot AI.
        </p>
      </div>

      {state.error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/12 px-3.5 py-3 text-xs leading-relaxed text-rose-200 backdrop-blur-sm"
        >
          <AlertCircleIcon size={16} className="mt-0.5 shrink-0 text-rose-400" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-slate-300"
          >
            Full Name
          </label>
          <div className="relative">
            <UserIcon
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="register-name"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              disabled={isPending}
              placeholder="Alex Rivera"
              className="glass-input w-full py-2.5 pl-10 pr-3.5 text-sm disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-email"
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
              id="register-email"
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
            htmlFor="register-password"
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
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              disabled={isPending}
              placeholder="At least 6 characters"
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

        <div>
          <label
            htmlFor="register-confirm"
            className="mb-1.5 block text-xs font-semibold text-slate-300"
          >
            Confirm Password
          </label>
          <div className="relative">
            <LockIcon
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="register-confirm"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              disabled={isPending}
              placeholder="Re-enter your password"
              className="glass-input w-full py-2.5 pl-10 pr-3.5 text-sm disabled:opacity-60"
            />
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
              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </RippleButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-sky-400 transition hover:text-sky-300"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
