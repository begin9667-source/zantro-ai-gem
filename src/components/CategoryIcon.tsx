import {
  Sparkles,
  LayoutTemplate,
  GraduationCap,
  Package,
  Image as ImageIcon,
  Music,
  Video,
  Code2,
  PenTool,
  FileText,
  Bot,
  Palette,
  Boxes,
  Briefcase,
  Megaphone,
  TrendingUp,
  Banknote,
  BookOpen,
  Zap,
  PenSquare,
  Wrench,
  Camera,
  Cpu,
  ShoppingBag,
  Globe,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  prompts: Sparkles,
  "prompt-packs": Sparkles,
  ai: Bot,
  "ai-tools": Bot,
  templates: LayoutTemplate,
  "notion-templates": LayoutTemplate,
  courses: GraduationCap,
  course: GraduationCap,
  education: GraduationCap,
  software: Code2,
  apps: Code2,
  ebooks: FileText,
  ebook: FileText,
  documents: FileText,
  graphics: Palette,
  design: PenTool,
  assets: ImageIcon,
  photos: ImageIcon,
  photography: Camera,
  music: Music,
  audio: Music,
  video: Video,
  videos: Video,
  digital: Package,
  business: Briefcase,
  marketing: Megaphone,
  productivity: TrendingUp,
  finance: Banknote,
  automation: Zap,
  "content-creation": PenSquare,
  content: PenSquare,
  freelancing: Wrench,
  tech: Cpu,
  ecommerce: ShoppingBag,
  other: Globe,
};

export function CategoryIcon({
  slug,
  className = "size-5",
  strokeWidth = 2,
}: {
  slug?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = (slug && map[slug.toLowerCase()]) || Boxes;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden />;
}
