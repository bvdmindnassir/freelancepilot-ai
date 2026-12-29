"use client";

import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/auth/actions";
import { LogOutIcon, SpinnerIcon } from "@/components/ui/Icons";

function LogoutSubmit({ variant }: { variant: "sidebar" | "topbar" }) {
  const { pending } = useFormStatus();

  if (variant === "sidebar") {
    return (
      <button
        type="submit"
        disabled={pending}
        aria-label="Sign out"
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? <SpinnerIcon size={14} /> : <LogOutIcon size={14} />}
        {pending ? "Signing out…" : "Sign Out"}
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Sign out"
      title="Sign out"
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 text-xs font-semibold text-slate-300 transition hover:border-rose-400/35 hover:bg-rose-500/15 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-60 sm:px-3"
    >
      {pending ? <SpinnerIcon size={15} /> : <LogOutIcon size={15} />}
      <span className="hidden md:inline">{pending ? "Signing out…" : "Sign Out"}</span>
    </button>
  );
}

export function LogoutButton({ variant = "sidebar" }: { variant?: "sidebar" | "topbar" }) {
  return (
    <form action={signOutAction}>
      <LogoutSubmit variant={variant} />
    </form>
  );
}
