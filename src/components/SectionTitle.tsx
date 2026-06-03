import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function SectionTitle({
  title,
  accent,
  viewAllTo,
  viewAllText,
}: {
  title: string;
  accent?: string;
  viewAllTo?: string;
  viewAllText?: string;
}) {
  return (
    <div className="flex items-end justify-between px-5 pt-8 pb-3 gap-3">
      <div className="min-w-0">
        {accent && (
          <div className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold mb-1">{accent}</div>
        )}
        <h2 className="text-[22px] font-black tracking-tight leading-tight">{title}</h2>
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="text-xs font-semibold text-primary flex items-center gap-1 shrink-0 hover:opacity-80 transition"
        >
          {viewAllText} <ArrowRight className="size-3.5" strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}
