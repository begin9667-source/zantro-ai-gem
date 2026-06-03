import { Link } from "@tanstack/react-router";
import { Star, Sparkles } from "lucide-react";
import { formatMMK } from "@/lib/format";
import { pickLocalized, useI18n } from "@/lib/i18n";
import { CategoryIcon } from "@/components/CategoryIcon";


export type ProductCardData = {
  slug: string;
  name_my: string;
  name_en: string;
  short_description_my: string | null;
  short_description_en: string | null;
  thumbnail_url: string | null;
  price: number;
  discount_price: number | null;
  rating_avg: number;
  rating_count: number;
  is_featured?: boolean;
  category?: { name_my: string; name_en: string; icon?: string | null } | null;
};

export function ProductCard({ p, size = "md" }: { p: ProductCardData; size?: "sm" | "md" | "lg" }) {
  const { lang, t } = useI18n();
  const name = pickLocalized(p, "name", lang);
  const desc = pickLocalized(p, "short_description", lang);
  const hasDiscount = p.discount_price != null && p.discount_price < p.price;
  const widths = { sm: "w-40", md: "w-full", lg: "w-full" };

  return (
    <Link
      to="/p/$slug"
      params={{ slug: p.slug }}
      className={`${widths[size]} group block`}
    >
      <div className="glass-strong rounded-3xl overflow-hidden shadow-soft transition-all duration-300 group-active:scale-[0.98] group-hover:shadow-glow">
        <div className="relative aspect-[4/3] bg-gradient-to-br from-primary/10 via-background to-gold/10 flex items-center justify-center overflow-hidden">
          {p.thumbnail_url ? (
            <img src={p.thumbnail_url} alt={name} className="size-full object-cover" loading="lazy" />
          ) : (
            <CategoryIcon slug={null} className="size-10 text-primary/70" strokeWidth={1.5} />
          )}
          {hasDiscount && (
            <div className="absolute top-2 left-2 bg-gold text-gold-foreground text-[10px] font-bold px-2 py-1 rounded-full shadow-gold">
              -{Math.round(100 - (p.discount_price! / p.price) * 100)}%
            </div>
          )}
          {p.is_featured && (
            <div className="absolute top-2 right-2 glass text-[10px] font-semibold px-2 py-1 rounded-full inline-flex items-center gap-1">
              <Sparkles className="size-3 text-gold" strokeWidth={2.2} /> {t.featured}
            </div>
          )}

        </div>
        <div className="p-3 space-y-1.5">
          <h3 className="font-semibold text-sm leading-tight line-clamp-2">{name}</h3>
          {desc && <p className="text-xs text-muted-foreground line-clamp-1">{desc}</p>}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-primary">{formatMMK(p.discount_price ?? p.price)}</span>
              {hasDiscount && <span className="text-[10px] text-muted-foreground line-through">{formatMMK(p.price)}</span>}
            </div>
            {p.rating_count > 0 && (
              <div className="flex items-center gap-0.5 text-xs">
                <Star className="size-3 fill-gold text-gold" />
                <span className="font-medium">{p.rating_avg.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
