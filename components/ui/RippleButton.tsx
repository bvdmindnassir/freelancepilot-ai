"use client";

import Link from "next/link";
import {
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

function useRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  function triggerRipple(event: MouseEvent<HTMLElement>) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = nextId.current++;

    setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 660);
  }

  const rippleLayer = (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="fp-ripple-span"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
          }}
        />
      ))}
    </span>
  );

  return { triggerRipple, rippleLayer };
}

interface RippleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "glass";
}

export function RippleButton({
  children,
  variant = "primary",
  className = "",
  onClick,
  ...props
}: RippleButtonProps) {
  const { triggerRipple, rippleLayer } = useRipple();

  const variantClasses =
    variant === "primary"
      ? "btn-electric text-white"
      : "border border-white/15 bg-white/[0.06] text-slate-100 backdrop-blur-md hover:border-blue-400/40 hover:bg-white/[0.11]";

  return (
    <button
      {...props}
      onClick={(event) => {
        triggerRipple(event);
        onClick?.(event);
      }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-65 ${variantClasses} ${className}`}
    >
      {rippleLayer}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

interface RippleLinkProps extends ComponentProps<typeof Link> {
  children: ReactNode;
  variant?: "primary" | "glass";
}

export function RippleLink({
  children,
  variant = "primary",
  className = "",
  onClick,
  ...props
}: RippleLinkProps) {
  const { triggerRipple, rippleLayer } = useRipple();

  const variantClasses =
    variant === "primary"
      ? "btn-electric text-white"
      : "border border-white/15 bg-white/[0.06] text-slate-100 backdrop-blur-md hover:border-blue-400/40 hover:bg-white/[0.11]";

  return (
    <Link
      {...props}
      onClick={(event) => {
        triggerRipple(event);
        onClick?.(event);
      }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold transition ${variantClasses} ${className}`}
    >
      {rippleLayer}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}
