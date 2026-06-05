import { Link } from "@tanstack/react-router";
import { Star, Heart } from "lucide-react";
import { formatMMK } from "@/lib/format";
import { pickLocalized, useI18n } from "@/lib/i18n";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export type ProductCardData = {
  id?: string;
  slug: string;
  public_id?: string | null;
  name_my: string;
  name_en: string;
  short_description_my: string | null;
  short_description_en: string | null;
  thumbnail_url: string | null;
  price: number;
  discount_price: number | null;
  rating_avg: number;
  rating_count: number;
  like_count?: number;
  is_featured?: boolean;
  category?: { name_my: string; name_en: string; icon?: string | null; slug?: string | null } | null;
};

export function ProductCard({ p, size = "md" }: { p: ProductCardData; size?: "sm" | "md" | "lg" }) {
  const { lang } = useI18n();
  const { user } = useAuth();
  const qc = useQueryClient();
  const name = pickLocalized(p, "name", lang);
  const categoryName = p.category ? pickLocalized(p.category, "name", lang) : null;
  const hasDiscount = p.discount_price != null && p.discount_price < p.price;
  const widths = { sm: "w-40", md: "w-full", lg: "w-full" };

  const liked = useQuery({
    queryKey: ["like", p.id, user?.id],
    enabled: !!user && !!p.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("product_likes")
        .select("id")
        .eq("user_id", user!.id)
        .eq("product_id", p.id!)
        .maybeSingle();
      return !!data;
    },
  });

  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!user || !p.id) return;
      if (liked.data) {
        await supabase.from("product_likes").delete().eq("user_id", user.id).eq("product_id", p.id);
      } else {
        await supabase.from("product_likes").insert({ user_id: user.id, product_id: p.id });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["like", p.id] });
      qc.invalidateQueries({ queryKey: ["product", p.slug] });
    },
  });

  return (
    <Link to="/p/$slug" params={{ slug: p.slug }} className={`${widths[size]} group block`}>
      <div className="space-y-3">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
          {p.thumbnail_url ? (
            <img
              src={p.thumbnail_url}
              alt={name}
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="size-full flex items-center justify-center text-muted-foreground">
              <CategoryIcon slug={p.category?.slug ?? null} className="size-8" strokeWidth={1.5} />
            </div>
          )}
          {p.public_id && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-background/85 backdrop-blur text-[10px] font-bold tracking-wider text-foreground border border-border/60">
              {p.public_id}
            </span>
          )}
          {p.id && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleLike.mutate(); }}
              className="absolute top-2 right-2 h-7 px-2 inline-flex items-center gap-1 rounded-full bg-background/85 backdrop-blur border border-border/60 active:scale-95 transition"
              aria-label="Like"
            >
              <Heart className={`size-3.5 ${liked.data ? "fill-destructive text-destructive" : "text-foreground"}`} strokeWidth={2.2} />
              <span className="text-[10px] font-bold text-foreground tabular-nums">{p.like_count ?? 0}</span>
            </button>
          )}
        </div>
        <div className="space-y-1 px-0.5">
          {categoryName && (
            <div className="text-[11px] font-medium text-muted-foreground tracking-tight uppercase">
              {categoryName}
            </div>
          )}
          <h3 className="font-semibold text-[14px] leading-snug tracking-tight line-clamp-2 text-foreground">
            {name}
          </h3>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold text-[14px] text-foreground tracking-tight">
                {formatMMK(p.discount_price ?? p.price)}
              </span>
              {hasDiscount && (
                <span className="text-[11px] text-muted-foreground line-through">{formatMMK(p.price)}</span>
              )}
            </div>
            {p.rating_count > 0 && (
              <div className="flex items-center gap-0.5 text-[11px] text-muted-foreground">
                <Star className="size-3 fill-foreground text-foreground" strokeWidth={0} />
                <span className="font-medium text-foreground">{p.rating_avg.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
