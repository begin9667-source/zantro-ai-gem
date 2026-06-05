import logoGlobe from "@/assets/zantro-globe.png";

type Size = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
const sizes: Record<Size, number> = { xs: 30, sm: 42, md: 56, lg: 78, xl: 132, "2xl": 184 };

export function ZantroLogo({
  size = "md",
  className,
  glow = true,
}: {
  size?: Size;
  className?: string;
  glow?: boolean;
}) {
  const px = sizes[size];
  return (
    <img
      src={logoGlobe}
      alt="ZANTRO"
      width={px}
      height={px}
      className={`logo-bright ${glow ? "glow-pulse-strong" : ""} ${className ?? ""}`}
      style={{
        width: px,
        height: px,
        objectFit: "contain",
        background: "transparent",
      }}
    />
  );
}

export function ZantroWordmark({
  size = "md",
  className,
  tagline = false,
}: {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  tagline?: boolean;
}) {
  const fontSize = { sm: 15, md: 19, lg: 24, xl: 32, "2xl": 44 }[size];
  const tagSize = { sm: 7, md: 8, lg: 9, xl: 11, "2xl": 13 }[size];
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className ?? ""}`}>
      <span
        className="font-black text-gradient-cosmic"
        style={{
          fontFamily: "var(--font-hero)",
          fontSize,
          letterSpacing: "0.32em",
          paddingLeft: "0.32em", // optical compensation so wordmark center aligns
          lineHeight: 1,
          textShadow:
            "0 0 18px oklch(0.72 0.24 245 / 55%), 0 0 36px oklch(0.68 0.26 295 / 35%)",
        }}
      >
        ZANTRO
      </span>
      {tagline && (
        <span
          className="mt-2 text-foreground/85 font-semibold uppercase"
          style={{
            fontFamily: "var(--font-tech)",
            fontSize: tagSize,
            letterSpacing: "0.5em",
            paddingLeft: "0.5em",
          }}
        >
          Digital Marketplace
        </span>
      )}
    </span>
  );
}
