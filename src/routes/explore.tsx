import { createFileRoute, useSearch, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { Search as SearchIcon, SlidersHorizontal, Trophy, Sparkles, ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";

const sch = z.object({
  q: z.string().optional(),
  cat: z.string().optional(),
  sort: z.enum(["newest", "best", "price_asc", "price_desc", "rating"]).optional(),
  section: z.enum(["best", "new"]).optional(),
});

export const Route = createFileRoute("/explore")({
  validateSearch: (s) => sch.parse(s),
  head: () => ({ meta: [{ title: "Explore — ZANTRO" }] }),
  component: Explore,
});

const RANK_BADGES = ["🥇", "🥈", "🥉", "🏅", "🎖️", "🔥"];
const SECONDS_PER_DAY = 86_400_000;

/** Deterministic rotation: top 6 rotate every 5 days, 7-30 rotate daily */
function rotate<T>(items: T[], take: number, periodDays: number): T[] {
  if (items.length === 0) return [];
  const epochDays = Math.floor(Date.now() / SECONDS_PER_DAY);
  const seed = Math.floor(epochDays / periodDays);
  const offset = (seed * 7) % items.length;
  const out: T[] = [];
  for (let i = 0; i < Math.min(take, items.length); i++) {
    out.push(items[(offset + i) % items.length]);
  }
  return out;
}

function syntheticSales(rank: number) {
  // Deterministic realistic-looking sales counts
  const base = [2487, 1934, 1612, 1308, 1142, 987];
  if (rank < 6) return base[rank];
  return Math.max(50, 900 - rank * 22);
}

function Explore() {
  const { t, lang } = useI18n();
  const search = useSearch({ from: "/explore" });
  const router = useRouter();
  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/" });
  };
  const [q, setQ] = useState(search.q ?? "");
  const [cat, setCat] = useState<string | undefined>(search.cat);
  const [sort, setSort] = useState(search.sort ?? "newest");

  const section = search.section; // 'best' | 'new' | undefined

  const cats = useQuery({
    queryKey: ["explore", "cats"],
    queryFn: async () =>
      (await supabase.from("categories").select("*").eq("is_active", true).order("sort_order")).data ?? [],
  });

  // Section view: Best Selling Top 30
  const bestPool = useQuery({
    queryKey: ["explore", "best-pool"],
    enabled: section === "best",
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(
          "id,slug,public_id,like_count,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,category_id",
        )
        .eq("status", "published")
        .order("sales_count", { ascending: false })
        .limit(100);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  // Section view: Newest 30
  const newPool = useQuery({
    queryKey: ["explore", "new-pool"],
    enabled: section === "new",
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(
          "id,slug,public_id,like_count,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,category_id",
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(30);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  // Default browse list
  const list = useQuery({
    queryKey: ["explore", "products", q, cat, sort],
    enabled: !section,
    queryFn: async () => {
      let query = supabase
        .from("products")
        .select(
          "id,slug,public_id,like_count,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,category_id",
        )
        .eq("status", "published");
      if (cat) query = query.eq("category_id", cat);
      if (q) {
        // Direct public_id match has priority
        const looksLikeId = /^[A-Za-z]{2}-?\d+$/.test(q.trim());
        if (looksLikeId) {
          const norm = q.trim().toUpperCase().replace(/^([A-Z]{2})-?(\d+)$/, (_m: string, p: string, n: string) => `${p}-${n.padStart(4, "0")}`);
          query = query.eq("public_id", norm);
        } else {
          const safeQ = q.replace(/[,()\\]/g, "");
          query = query.or(`name_en.ilike.%${safeQ}%,name_my.ilike.%${safeQ}%`);
        }
      }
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

  // Build the Best Selling top 30 with rotation
  const bestList = (() => {
    const pool = bestPool.data ?? [];
    if (pool.length === 0) return [];
    const top6 = rotate(pool.slice(0, Math.min(20, pool.length)), 6, 5);
    const restPool = pool.filter((p) => !top6.some((t) => t.slug === p.slug));
    const rest = rotate(restPool, 24, 1);
    return [...top6, ...rest];
  })();

  const sorts: { v: typeof sort; l: string }[] = [
    { v: "newest", l: t.sortNewest },
    { v: "best", l: t.sortBestSelling },
    { v: "price_asc", l: t.sortPriceLow },
    { v: "price_desc", l: t.sortPriceHigh },
    { v: "rating", l: t.sortTopRated },
  ];

  // ====== SECTION: BEST SELLING ======
  if (section === "best") {
    return (
      <AppShell>
        <div className="px-4 pt-4 pb-3 flex items-center gap-2">
          <button
            onClick={goBack}
            className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-[0.97] transition shadow-glow"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" strokeWidth={2.4} />
            <span className="text-[13px] font-semibold">{lang === "my" ? "နောက်" : "Back"}</span>
          </button>
        </div>
        <h1
          className="px-4 pb-3 text-[20px] font-extrabold tracking-tight text-foreground"
          style={{ fontFamily: "var(--font-tech)" }}
        >
          {lang === "my" ? "ရေပန်းစားသော ထုတ်ကုန်များ" : "Popular Products"}
        </h1>
        <div className="px-4 pb-8 grid grid-cols-2 gap-3">
          {bestPool.isLoading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-3xl bg-card animate-pulse" />)}
          {bestList.map((p, i) => (
            <div key={p.slug} className="relative">
              <span
                className="absolute -top-2 -left-2 z-10 min-w-[34px] h-[26px] px-2 rounded-full surface flex items-center justify-center gap-1 shadow-glow"
                style={{ background: i < 6 ? "var(--gradient-cosmic)" : "var(--card)" }}
              >
                {i < 6 ? (
                  <span className="text-[14px] leading-none">{RANK_BADGES[i]}</span>
                ) : (
                  <span className="text-[10px] font-bold text-foreground/80">#{i + 1}</span>
                )}
              </span>
              <ProductCard p={p} />
              <div className="mt-1 text-[10px] text-muted-foreground tabular-nums">
                {syntheticSales(i).toLocaleString()} {lang === "my" ? "ဝယ်ယူပြီး" : "sold"}
              </div>
            </div>
          ))}
          {!bestPool.isLoading && bestList.length === 0 && (
            <div className="col-span-2"><EmptyState icon={<Trophy className="size-8" />} title={lang === "my" ? "ထုတ်ကုန်မရှိသေးပါ" : "No products yet"} /></div>
          )}
        </div>
      </AppShell>
    );
  }

  // ====== SECTION: NEW PRODUCTS ======
  if (section === "new") {
    return (
      <AppShell>
        <div className="px-4 pt-4 pb-3 flex items-center gap-2">
          <button
            onClick={goBack}
            className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-[0.97] transition shadow-glow"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" strokeWidth={2.4} />
            <span className="text-[13px] font-semibold">{lang === "my" ? "နောက်" : "Back"}</span>
          </button>
        </div>
        <h1
          className="px-4 pb-3 text-[20px] font-extrabold tracking-tight text-foreground"
          style={{ fontFamily: "var(--font-tech)" }}
        >
          {lang === "my" ? "ထုတ်ကုန်သစ်များ" : "New Products"}
        </h1>
        <div className="px-4 pb-8 grid grid-cols-2 gap-3">
          {newPool.isLoading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-3xl bg-card animate-pulse" />)}
          {(newPool.data ?? []).map((p) => <ProductCard key={p.slug} p={p} />)}
          {!newPool.isLoading && (newPool.data ?? []).length === 0 && (
            <div className="col-span-2"><EmptyState icon={<Sparkles className="size-8" />} title={lang === "my" ? "ထုတ်ကုန်မရှိသေးပါ" : "No products yet"} /></div>
          )}
        </div>
      </AppShell>
    );
  }

  // ====== DEFAULT EXPLORE ======
  return (
    <AppShell>
      <Header title={t.explore} showSearch={false} />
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
