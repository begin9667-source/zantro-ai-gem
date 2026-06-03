type Size = "sm" | "md" | "lg";

const sizes: Record<Size, number> = { sm: 28, md: 36, lg: 56 };

export function ZantroLogo({ size = "md", className }: { size?: Size; className?: string }) {
  const px = sizes[size];
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Zantro"
      role="img"
    >
      <defs>
        <linearGradient id="zantro-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--primary-glow)" />
        </linearGradient>
        <linearGradient id="zantro-accent" x1="8" y1="40" x2="40" y2="8" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--gold)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="13" fill="url(#zantro-bg)" />
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="12.5"
        stroke="var(--gold)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      {/* Stylized Z */}
      <path
        d="M14 14.5h20l-15 18h15"
        stroke="var(--primary-foreground)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Gold diagonal accent */}
      <path
        d="M11 36.5l26-26"
        stroke="url(#zantro-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="37" cy="11" r="2.2" fill="var(--gold)" />
    </svg>
  );
}
