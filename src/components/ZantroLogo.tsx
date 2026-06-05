import logoGlobe from "@/assets/zantro-globe.png";
import wordmarkAsset from "@/assets/zantro-wordmark.jpeg.asset.json";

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
  // Use the official custom-drawn ZANTRO wordmark (image asset).
  // The artwork already contains the DIGITAL MARKETPLACE tagline,
  // so we crop it out when `tagline` is false using object-position.
  const height = { sm: 18, md: 24, lg: 32, xl: 46, "2xl": 64 }[size];
  // Original image is ~1000x340 (aspect ~2.94). With tagline ratio ~2.94, without ~3.9.
  const aspect = tagline ? 2.94 : 3.9;
  const width = Math.round(height * aspect);
  return (
    <span
      className={`inline-block ${className ?? ""}`}
      style={{ width, height, lineHeight: 0 }}
    >
      <img
        src={wordmarkAsset.url}
        alt="ZANTRO — Digital Marketplace"
        style={{
          width,
          height: tagline ? height : Math.round(height * 2.94 / aspect * (2.94 / 2.94)),
          display: "block",
          objectFit: "cover",
          objectPosition: "top",
          filter:
            "drop-shadow(0 0 12px oklch(0.72 0.24 245 / 55%)) drop-shadow(0 0 28px oklch(0.68 0.26 295 / 35%))",
        }}
        // If tagline=false we render only the top ~70% of the image (the ZANTRO letters)
        // by clipping with a fixed aspect container.
      />
    </span>
  );
}
