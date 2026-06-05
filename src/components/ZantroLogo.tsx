import logoGlobe from "@/assets/zantro-globe.png";
import wordmarkAsset from "@/assets/zantro-wordmark.png.asset.json";

type Size = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
const sizes: Record<Size, number> = { xs: 32, sm: 54, md: 68, lg: 92, xl: 156, "2xl": 208 };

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
  // Official ZANTRO wordmark — uploaded PNG (transparent background).
  // Source PNG is 1005x1005 with the wordmark + "DIGITAL MARKETPLACE"
  // tagline occupying bbox x:201-804 y:444-562 (≈603x118, ratio ≈5.11:1).
  // We crop to that bbox via a sized window + scaled, positioned image so
  // the artwork sits flush without surrounding whitespace.
  const SRC = 1005;
  const BBOX = { x: 201, y: 444, w: 603, h: 118 };
  // For tagline=false, clip lower ~28% (tagline strip) by tightening height.
  const cropH = tagline ? BBOX.h : Math.round(BBOX.h * 0.72);
  const ratio = BBOX.w / cropH;

  // Reduced further so the entire wordmark always fits without crop/overflow.
  const displayH = { sm: 14, md: 17, lg: 20, xl: 32, "2xl": 42 }[size];
  const displayW = Math.round(displayH * ratio);
  const scale = displayH / cropH;
  const fullW = Math.round(SRC * scale);
  const offsetX = -Math.round(BBOX.x * scale);
  const offsetY = -Math.round(BBOX.y * scale);

  return (
    <span
      className={`inline-block overflow-hidden ${className ?? ""}`}
      style={{ width: displayW, height: displayH, lineHeight: 0 }}
      aria-label={tagline ? "ZANTRO — Digital Marketplace" : "ZANTRO"}
      role="img"
    >
      <img
        src={wordmarkAsset.url}
        alt=""
        draggable={false}
        style={{
          width: fullW,
          height: "auto",
          maxWidth: "none",
          display: "block",
          transform: `translate(${offsetX}px, ${offsetY}px)`,
        filter:
            "drop-shadow(0 0 10px oklch(0.72 0.24 245 / 55%)) drop-shadow(0 0 22px oklch(0.68 0.26 295 / 40%))",
        }}
      />
    </span>
  );
}
