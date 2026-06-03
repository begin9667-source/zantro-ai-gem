import type { ReactNode } from "react";

export function EmptyState({ icon, title, desc, action }: { icon?: ReactNode; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="size-20 rounded-full glass-strong flex items-center justify-center mb-4 text-3xl">{icon ?? "✨"}</div>
      <h3 className="font-semibold text-lg">{title}</h3>
      {desc && <p className="text-sm text-muted-foreground mt-1 max-w-xs">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
