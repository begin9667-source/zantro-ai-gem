import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { Search as SearchIcon, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";

const sch = z.object({ q: z.string().optional(), cat: z.string().optional(), sort: z.enum(["newest","best","price_asc","price_desc","rating"]).optional() });

export const Route = createFileRoute("/explore")({
  validateSearch: (s) => sch.parse(s),
  head: () => ({ meta: [{ title: "Explore — Zantro" }] }),
  component: Explore,
});

function Explore() {
  const { t, lang } = useI18n();
  const search = useSearch({ from: "/explore" });
  const [q, setQ] = useState(search.q ?? "");
  const [cat, setCat] = useState<string | undefined>(search.cat);
  const [sort, setSort] = useState(search.sort ?? "newest");

  const cats = useQuery({
    queryKey: ["explore", "cats"],
    queryFn: async () => (await supabase.from("categories").select("*").eq("is_active", true).order("sort_order")).data ?? [],
  });

  const list = useQuery({
    queryKey: ["explore", "products", q, cat, sort],
    queryFn: async () => {
      let query = supabase.from("products")
        .select("slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,category_id")
        .eq("status", "published");
      if (cat) query = query.eq("category_id", cat);
      if (q) query = query.or(`name_en.ilike.%${q}%,name_my.ilike.%${q}%,tags.cs.{${q}}`);
      switch (sort) {
        case "best": query = query.order("sales_count", { ascending: false }); break;
        case "price_asc": query = query.order("price", { ascending: true }); break;
        case "price_desc": query = query.order("price", { ascending: false }); break;
        case "rating": query = query.order("rating_avg", { ascending: false }); break;
        default: query = query.order("created_at", { ascending: false });
      }
      const { data } = await query.limit(60);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  const sorts: { v: typeof sort; l: string }[] = [
    { v: "newest", l: t.sortNewest },
    { v: "best", l: t.sortBestSelling },
    { v: "price_asc", l: t.sortPriceLow },
    { v: "price_desc", l: t.sortPriceHigh },
    { v: "rating", l: t.sortTopRated },
  ];

  return (
    <AppShell>
      <Header title={t.explore} />
      <div className="px-4 pt-2 sticky top-0 z-30 bg-background/80 backdrop-blur-lg pb-3">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="pl-10 h-12 rounded-2xl bg-card border-border" />
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto -mx-1 hide-scrollbar px-1">
          <button onClick={() => setCat(undefined)} className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${!cat ? "bg-primary text-primary-foreground" : "glass"}`}>
            {lang === "my" ? "အားလုံး" : "All"}
          </button>
          {(cats.data ?? []).map((c) => (
            <button key={c.id} onClick={() => setCat(cat === c.id ? undefined : c.id)} className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${cat === c.id ? "bg-primary text-primary-foreground" : "glass"}`}>
              {c.icon} {pickLocalized(c, "name", lang)}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-2 overflow-x-auto -mx-1 hide-scrollbar px-1">
          <SlidersHorizontal className="size-3.5 mt-2 text-muted-foreground shrink-0" />
          {sorts.map((s) => (
            <button key={s.v} onClick={() => setSort(s.v)} className={`shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full transition ${sort === s.v ? "bg-gold text-gold-foreground" : "text-muted-foreground"}`}>
              {s.l}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-8">
        {list.isLoading ? (
          <div className="grid grid-cols-2 gap-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-3xl bg-card animate-pulse" />)}</div>
        ) : list.data && list.data.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">{list.data.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        ) : (
          <EmptyState icon={<SearchIcon className="size-8" strokeWidth={1.6} />} title={lang === "my" ? "ထုတ်ကုန်မတွေ့ပါ" : "No products found"} />
        )}
      </div>
    </AppShell>
  );
}
