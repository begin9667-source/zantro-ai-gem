type Size = "sm" | "md" | "lg";

const sizes: Record<Size, number> = { sm: 24, md: 30, lg: 44 };

export function ZantroLogo({ size = "md", className }: { size?: Size; className?: string }) {
  const px = sizes[size];
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Zantro"
      role="img"
    >
      <rect x="0" y="0" width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M10 10.5h12l-9 11h9"
        stroke="var(--background)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
