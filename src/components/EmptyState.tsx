import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({
  icon,
  title,
  desc,
  action,
}: {
  icon?: ReactNode;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="size-20 rounded-2xl glass-strong flex items-center justify-center mb-4 text-muted-foreground">
        {icon ?? <Inbox className="size-8" strokeWidth={1.6} />}
      </div>
      <h3 className="font-semibold text-base">{title}</h3>
      {desc && <p className="text-sm text-muted-foreground mt-1.5 max-w-xs leading-relaxed">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
