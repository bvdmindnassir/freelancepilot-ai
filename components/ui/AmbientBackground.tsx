export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050918]"
    >
      {/* Subtle futuristic grid */}
      <div className="cyber-grid absolute inset-0 opacity-80" />

      {/* Drifting electric blue orb */}
      <div className="aurora-a absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full bg-blue-600/22 blur-[120px]" />

      {/* Drifting violet orb */}
      <div className="aurora-b absolute -right-32 top-1/4 h-[32rem] w-[32rem] rounded-full bg-violet-600/20 blur-[130px]" />

      {/* Drifting cyan bottom accent */}
      <div className="aurora-c absolute -bottom-40 left-1/3 h-[28rem] w-[28rem] rounded-full bg-sky-500/15 blur-[120px]" />

      {/* Subtle vignette to anchor focus */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,9,24,0.58)_100%)]" />
    </div>
  );
}
