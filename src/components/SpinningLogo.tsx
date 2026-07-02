export function SpinningLogo({ size = 40, halo = true, className = "" }: { size?: number; halo?: boolean; className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-label="Pipes by Fady"
    >
      {halo && (
        <span
          className="absolute inset-0 rounded-full animate-pulse-gold"
          style={{
            background:
              "radial-gradient(circle, oklch(0.82 0.13 85 / 0.35) 0%, transparent 65%)",
          }}
        />
      )}
      <img
        src="/brand/logo.jpg"
        alt="Pipes by Fady"
        loading="lazy"
        decoding="async"
        className="relative h-full w-full rounded-full object-cover animate-spin-slow"
        style={{ boxShadow: "0 0 0 1px oklch(0.82 0.13 85 / 0.35)" }}
      />
    </span>
  );
}
