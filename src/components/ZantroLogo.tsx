import logoGlobe from "@/assets/zantro-globe.png";

type Size = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
const sizes: Record<Size, number> = { xs: 26, sm: 34, md: 46, lg: 64, xl: 110, "2xl": 160 };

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
      className={`${glow ? "glow-pulse" : ""} ${className ?? ""}`}
      style={{ width: px, height: px, objectFit: "contain", background: "transparent" }}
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
  const fontSize = { sm: 16, md: 20, lg: 26, xl: 36, "2xl": 48 }[size];
  const tagSize = { sm: 7, md: 8, lg: 10, xl: 12, "2xl": 14 }[size];
  return (
    <span className={`inline-flex flex-col items-start leading-none ${className ?? ""}`}>
      <span
        className="font-bold text-gradient-cosmic"
        style={{
          fontFamily: "var(--font-display)",
          fontSize,
          letterSpacing: "0.22em",
          lineHeight: 1,
          textShadow: "0 0 24px oklch(0.72 0.24 245 / 35%)",
        }}
      >
        ZANTRO
      </span>
      {tagline && (
        <span
          className="mt-1.5 text-foreground/70 font-medium uppercase"
          style={{
            fontFamily: "var(--font-tech)",
            fontSize: tagSize,
            letterSpacing: "0.42em",
          }}
        >
          Digital Marketplace
        </span>
      )}
    </span>
  );
}
