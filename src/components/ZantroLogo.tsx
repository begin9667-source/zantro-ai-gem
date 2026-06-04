import logo from "@/assets/zantro-logo.png.asset.json";

type Size = "xs" | "sm" | "md" | "lg" | "xl";
const sizes: Record<Size, number> = { xs: 22, sm: 30, md: 40, lg: 56, xl: 96 };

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
      src={logo.url}
      alt="ZANTRO"
      width={px}
      height={px}
      className={`${glow ? "glow-pulse" : ""} ${className ?? ""}`}
      style={{ width: px, height: px, objectFit: "contain" }}
    />
  );
}

export function ZantroWordmark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const fontSize = { sm: 18, md: 22, lg: 28, xl: 40 }[size];
  return (
    <span
      className={`font-extrabold tracking-[-0.04em] uppercase text-gradient-cosmic ${className ?? ""}`}
      style={{
        fontFamily: "var(--font-display)",
        fontSize,
        letterSpacing: "0.04em",
        lineHeight: 1,
      }}
    >
      ZANTRO
    </span>
  );
}
