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
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  prompts: Sparkles,
  "prompt-packs": Sparkles,
  ai: Bot,
  templates: LayoutTemplate,
  "notion-templates": LayoutTemplate,
  courses: GraduationCap,
  course: GraduationCap,
  software: Code2,
  apps: Code2,
  ebooks: FileText,
  documents: FileText,
  graphics: Palette,
  design: PenTool,
  assets: ImageIcon,
  photos: ImageIcon,
  music: Music,
  audio: Music,
  video: Video,
  videos: Video,
  digital: Package,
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
