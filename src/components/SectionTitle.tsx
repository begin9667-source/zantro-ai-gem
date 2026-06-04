import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function SectionTitle({
  title,
  accent: _accent,
  viewAllTo,
  viewAllText,
}: {
  title: string;
  accent?: string;
  viewAllTo?: string;
  viewAllText?: string;
}) {
  return (
    <div className="flex items-end justify-between px-5 pt-10 pb-4 gap-3">
      <h2 className="text-[22px] font-bold tracking-[-0.02em] leading-tight text-foreground">
        {title}
      </h2>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="text-[13px] font-medium text-muted-foreground hover:text-foreground transition flex items-center gap-1 shrink-0"
        >
          {viewAllText} <ArrowRight className="size-3.5" strokeWidth={2} />
        </Link>
      )}
    </div>
  );
}
