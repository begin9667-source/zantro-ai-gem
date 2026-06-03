import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function SectionTitle({ title, accent, viewAllTo, viewAllText }: { title: string; accent?: string; viewAllTo?: string; viewAllText?: string }) {
  return (
    <div className="flex items-end justify-between px-4 pt-6 pb-3">
      <div>
        {accent && <div className="text-[10px] uppercase tracking-widest text-gold font-bold">{accent}</div>}
        <h2 className="text-xl font-black tracking-tight">{title}</h2>
      </div>
      {viewAllTo && (
        <Link to={viewAllTo} className="text-xs font-semibold text-primary flex items-center gap-1">
          {viewAllText} <ArrowRight className="size-3" />
        </Link>
      )}
    </div>
  );
}
