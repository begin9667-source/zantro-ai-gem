import { cn } from "@/lib/utils";
import {
  Briefcase,
  Megaphone,
  Bot,
  Code2,
  LayoutTemplate,
  GraduationCap,
  PenTool,
  TrendingUp,
  Banknote,
  BookOpen,
  Zap,
  PenSquare,
  Wrench,
  Boxes,
  type LucideIcon,
} from "lucide-react";

/**
 * ZANTRO custom icon system.
 * Each icon is rendered inside a futuristic neon tile with cosmic gradient,
 * giving the platform its own branded iconography on top of clean lucide glyphs.
 */
export type ZIconName =
  | "business"
  | "marketing"
  | "ai"
  | "software"
  | "templates"
  | "courses"
  | "design"
  | "productivity"
  | "finance"
  | "education"
  | "ebooks"
  | "automation"
  | "content"
  | "freelancing"
  | "other";

const ICONS: Record<ZIconName, { icon: LucideIcon; from: string; to: string }> = {
  business:     { icon: Briefcase,     from: "#3b82f6", to: "#06b6d4" },
  marketing:    { icon: Megaphone,     from: "#ec4899", to: "#f97316" },
  ai:           { icon: Bot,           from: "#7c3aed", to: "#3b82f6" },
  software:     { icon: Code2,         from: "#22d3ee", to: "#6366f1" },
  templates:    { icon: LayoutTemplate,from: "#10b981", to: "#06b6d4" },
  courses:      { icon: GraduationCap, from: "#f59e0b", to: "#ef4444" },
  design:       { icon: PenTool,       from: "#ec4899", to: "#8b5cf6" },
  productivity: { icon: TrendingUp,    from: "#06b6d4", to: "#3b82f6" },
  finance:      { icon: Banknote,      from: "#22c55e", to: "#10b981" },
  education:    { icon: BookOpen,      from: "#f59e0b", to: "#f97316" },
  ebooks:       { icon: BookOpen,      from: "#a855f7", to: "#ec4899" },
  automation:   { icon: Zap,           from: "#facc15", to: "#f97316" },
  content:      { icon: PenSquare,     from: "#3b82f6", to: "#8b5cf6" },
  freelancing:  { icon: Wrench,        from: "#64748b", to: "#0ea5e9" },
  other:        { icon: Boxes,         from: "#64748b", to: "#475569" },
};

export function ZIcon({
  name,
  size = 44,
  className,
}: {
  name: ZIconName;
  size?: number;
  className?: string;
}) {
  const cfg = ICONS[name] ?? ICONS.other;
  const Icon = cfg.icon;
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-2xl shadow-glow overflow-hidden",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${cfg.from}, ${cfg.to})`,
      }}
      aria-hidden
    >
      <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(circle_at_30%_20%,white,transparent_60%)]" />
      <Icon className="relative text-white" size={Math.round(size * 0.5)} strokeWidth={2.1} />
    </div>
  );
}

export const Z_CATEGORIES: { name: ZIconName; label: string; slug: string }[] = [
  { name: "business",     label: "Business",      slug: "business" },
  { name: "marketing",    label: "Marketing",     slug: "marketing" },
  { name: "ai",           label: "AI Tools",      slug: "ai-tools" },
  { name: "software",     label: "Software",      slug: "software" },
  { name: "templates",    label: "Templates",     slug: "templates" },
  { name: "courses",      label: "Courses",       slug: "courses" },
  { name: "design",       label: "Design",        slug: "design" },
  { name: "productivity", label: "Productivity",  slug: "productivity" },
  { name: "finance",      label: "Finance",       slug: "finance" },
  { name: "education",    label: "Education",     slug: "education" },
  { name: "ebooks",       label: "Ebooks",        slug: "ebooks" },
  { name: "automation",   label: "Automation",    slug: "automation" },
  { name: "content",      label: "Content",       slug: "content-creation" },
  { name: "freelancing",  label: "Freelancing",   slug: "freelancing" },
  { name: "other",        label: "Other",         slug: "other" },
];