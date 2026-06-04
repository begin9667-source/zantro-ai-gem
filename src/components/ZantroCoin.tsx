import logo from "@/assets/zantro-logo.png.asset.json";

type Size = "xs" | "sm" | "md" | "lg" | "xl";
const sizes: Record<Size, number> = { xs: 16, sm: 22, md: 32, lg: 56, xl: 120 };

export function ZantroCoin({
  size = "sm",
  className,
  spin = false,
}: {
  size?: Size;
  className?: string;
  spin?: boolean;
}) {
  const px = sizes[size];
  return (
    <span
      className={`relative inline-flex items-center justify-center ${spin ? "coin-spin" : ""} ${className ?? ""}`}
      style={{
        width: px,
        height: px,
        borderRadius: "9999px",
        background:
          "radial-gradient(circle at 30% 25%, #fff7c2 0%, #fcd34d 28%, #f59e0b 60%, #b45309 100%)",
        boxShadow:
          "inset 0 -2px 4px rgba(120,53,15,0.55), inset 0 2px 4px rgba(255,247,194,0.6), 0 4px 14px -4px rgba(245,158,11,0.55)",
      }}
      aria-label="ZANTRO Coin"
    >
      <img
        src={logo.url}
        alt=""
        width={Math.round(px * 0.7)}
        height={Math.round(px * 0.7)}
        style={{
          width: Math.round(px * 0.7),
          height: Math.round(px * 0.7),
          objectFit: "contain",
          mixBlendMode: "multiply",
          opacity: 0.92,
        }}
      />
    </span>
  );
}
