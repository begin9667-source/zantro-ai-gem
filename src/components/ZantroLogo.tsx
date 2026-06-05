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
  // Official custom-drawn ZANTRO wordmark (image asset).
  // Image intrinsic ratio ~ 1000 x 340 (≈2.94:1) and contains "ZANTRO" on top
  // with "DIGITAL MARKETPLACE" tagline below (tagline occupies the bottom ~28%).
  // When tagline=false, clip the bottom off via an overflow wrapper.
  const IMG_RATIO = 1000 / 340;
  const LETTERS_RATIO = 1000 / 245; // approx area covering only ZANTRO letters

  // Heights are tuned for "ZANTRO letters" visual size (without tagline).
  const letterH = { sm: 16, md: 22, lg: 30, xl: 44, "2xl": 60 }[size];

  if (tagline) {
    const w = Math.round(letterH * IMG_RATIO * 1.35);
    const h = Math.round(w / IMG_RATIO);
    return (
      <img
        src={wordmarkAsset.url}
        alt="ZANTRO — Digital Marketplace"
        width={w}
        height={h}
        className={className}
        style={{
          width: w,
          height: h,
          display: "block",
          filter:
            "drop-shadow(0 0 14px oklch(0.72 0.24 245 / 55%)) drop-shadow(0 0 32px oklch(0.68 0.26 295 / 35%))",
        }}
      />
    );
  }

  // No tagline: clip image so only the ZANTRO letters show.
  const w = Math.round(letterH * LETTERS_RATIO);
  const fullImgH = Math.round(w / IMG_RATIO);
  return (
    <span
      className={`inline-block overflow-hidden ${className ?? ""}`}
      style={{ width: w, height: letterH, lineHeight: 0 }}
      aria-label="ZANTRO"
      role="img"
    >
      <img
        src={wordmarkAsset.url}
        alt=""
        style={{
          width: w,
          height: fullImgH,
          display: "block",
          filter:
            "drop-shadow(0 0 10px oklch(0.72 0.24 245 / 55%)) drop-shadow(0 0 22px oklch(0.68 0.26 295 / 35%))",
        }}
      />
    </span>
  );
}
