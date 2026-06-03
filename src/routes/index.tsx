import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { SectionTitle } from "@/components/SectionTitle";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { Search, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Zantro — Premium Digital Marketplace" }] }),
  component: HomePage,
});

function HomePage() {
  const { t, lang } = useI18n();

  const featured = useQuery({
    queryKey: ["home", "featured"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(name_my,name_en,icon)")
        .eq("status", "published")
        .eq("is_featured", true)
        .limit(6);
      return (data ?? []) as unknown as (ProductCardData & { categories: ProductCardData["category"] })[];
    },
  });

  const trending = useQuery({
    queryKey: ["home", "trending"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured")
        .eq("status", "published")
        .order("sales_count", { ascending: false })
        .limit(8);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  const newest = useQuery({
    queryKey: ["home", "newest"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  const cats = useQuery({
    queryKey: ["home", "cats"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").eq("is_active", true).order("sort_order");
      return data ?? [];
    },
  });

  const announce = useQuery({
    queryKey: ["home", "announce"],
    queryFn: async () => {
      const { data } = await supabase.from("announcements").select("*").eq("is_active", true).limit(1).maybeSingle();
      return data;
    },
  });

  return (
    <AppShell>
      <Header />
      {/* Hero */}
      <section className="px-4 pt-2 pb-4">
        <div className="relative rounded-3xl overflow-hidden p-5 bg-gradient-to-br from-primary via-primary to-primary-glow text-primary-foreground shadow-glow">
          <div className="absolute -right-6 -bottom-6 size-40 rounded-full bg-gold/30 blur-2xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-1 bg-gold/20 text-primary-foreground/90 text-[10px] font-bold px-2 py-1 rounded-full mb-2">
              <Sparkles className="size-3" /> {lang === "my" ? "ပရီမီယံ" : "PREMIUM"}
            </div>
            <h1 className="font-black text-2xl leading-tight">{t.tagline}</h1>
            <p className="text-xs opacity-80 mt-1">{lang === "my" ? "Prompt, Template, Course နှင့် Software များ" : "Prompts, templates, courses, and software."}</p>
            <Link to="/explore" className="mt-4 inline-flex items-center gap-2 bg-gold text-gold-foreground px-4 py-2.5 rounded-2xl font-bold text-sm shadow-gold">
              <Search className="size-4" /> {t.explore}
            </Link>
          </div>
        </div>
      </section>

      {announce.data && (
        <div className="px-4">
          <div className="glass-strong rounded-2xl p-3 flex gap-2 items-start">
            <div className="text-gold text-lg">📣</div>
            <div className="min-w-0">
              <div className="font-bold text-sm">{lang === "my" ? announce.data.title_my : announce.data.title_en}</div>
              {(announce.data.body_my || announce.data.body_en) && (
                <div className="text-xs text-muted-foreground line-clamp-2">
                  {lang === "my" ? announce.data.body_my : announce.data.body_en}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      <SectionTitle title={t.categories} accent="Browse" viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-4 grid grid-cols-3 gap-2.5">
        {(cats.data ?? []).map((c) => (
          <Link key={c.id} to="/c/$slug" params={{ slug: c.slug }} className="glass-strong rounded-2xl p-3 flex flex-col items-center gap-1 text-center shadow-soft active:scale-95 transition">
            <span className="text-2xl">{c.icon ?? "✨"}</span>
            <span className="text-[11px] font-semibold leading-tight line-clamp-2">{pickLocalized(c, "name", lang)}</span>
          </Link>
        ))}
      </div>

      {/* Featured */}
      <SectionTitle title={t.featured} accent="Hand-picked" viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-4 overflow-x-auto -mx-1 hide-scrollbar">
        <div className="flex gap-3 px-1 pb-1">
          {(featured.data ?? []).map((p) => (
            <div key={p.slug} className="w-44 shrink-0"><ProductCard p={{ ...p, category: p.categories ?? null }} size="sm" /></div>
          ))}
          {featured.isLoading && Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="w-44 h-56 shrink-0 glass-strong rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>

      {/* Trending */}
      <SectionTitle title={t.trending} accent="Hot" viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-4 grid grid-cols-2 gap-3">
        {(trending.data ?? []).map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>

      {/* Newest */}
      <SectionTitle title={t.newArrivals} accent="Fresh" viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-4 grid grid-cols-2 gap-3 pb-12">
        {(newest.data ?? []).map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </AppShell>
  );
}
