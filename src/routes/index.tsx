import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { SectionTitle } from "@/components/SectionTitle";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zantro — One place for all digital products" },
      {
        name: "description",
        content:
          "Discover prompts, templates, software, courses and digital assets. Premium digital marketplace with secure payments and instant delivery.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t, lang } = useI18n();

  const featured = useQuery({
    queryKey: ["home", "featured"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(slug,name_my,name_en,icon)",
        )
        .eq("status", "published")
        .eq("is_featured", true)
        .limit(6);
      return (data ?? []) as unknown as (ProductCardData & {
        categories: ProductCardData["category"];
      })[];
    },
  });

  const trending = useQuery({
    queryKey: ["home", "trending"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(slug,name_my,name_en,icon)",
        )
        .eq("status", "published")
        .order("sales_count", { ascending: false })
        .limit(6);
      return (data ?? []) as unknown as (ProductCardData & { categories: ProductCardData["category"] })[];
    },
  });

  const newest = useQuery({
    queryKey: ["home", "newest"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(slug,name_my,name_en,icon)",
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(4);
      return (data ?? []) as unknown as (ProductCardData & { categories: ProductCardData["category"] })[];
    },
  });

  const cats = useQuery({
    queryKey: ["home", "cats"],
    queryFn: async () => {
      const { data } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      return data ?? [];
    },
  });

  const heroHeadline =
    lang === "my" ? "ဒစ်ဂျစ်တယ်ထုတ်ကုန်များအတွက် တစ်နေရာတည်း။" : "One place for all digital products.";
  const heroSubtitle =
    lang === "my"
      ? "Prompts၊ Templates၊ Software၊ Courses နှင့် digital assets များကို ပြောင်းမြောက်သော developer နှင့် creator များထံမှ ဝယ်ယူပါ။"
      : "Prompts, templates, software, courses, and digital assets — built by independent creators, delivered instantly.";

  return (
    <AppShell>
      <Header />

      {/* Hero — editorial, minimal */}
      <section className="px-5 pt-8 pb-6">
        <h1
          className="font-extrabold text-[34px] leading-[1.05] tracking-[-0.035em] text-foreground"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {heroHeadline}
        </h1>
        <p className="mt-4 text-[15px] leading-[1.55] text-muted-foreground max-w-[42ch]">
          {heroSubtitle}
        </p>
        <div className="mt-6 flex items-center gap-2">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 bg-foreground text-background px-5 h-11 rounded-full font-medium text-[14px] hover:opacity-90 active:scale-[0.98] transition"
          >
            {lang === "my" ? "ဈေးကို ရှာဖွေ" : "Browse marketplace"}
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </Link>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 bg-muted text-foreground px-5 h-11 rounded-full font-medium text-[14px] hover:bg-accent active:scale-[0.98] transition"
          >
            {lang === "my" ? "ရောင်းမည်" : "Start selling"}
          </Link>
        </div>
      </section>

      {/* Categories — refined chips */}
      {(cats.data?.length ?? 0) > 0 && (
        <section className="px-5 pt-2">
          <div className="overflow-x-auto hide-scrollbar -mx-5 px-5">
            <div className="flex gap-2 pb-1 w-max">
              {(cats.data ?? []).map((c) => (
                <Link
                  key={c.id}
                  to="/c/$slug"
                  params={{ slug: c.slug }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-muted text-foreground text-[13px] font-medium border border-transparent hover:border-border hover:bg-card transition"
                >
                  <CategoryIcon slug={c.slug} className="size-[14px]" strokeWidth={2} />
                  {pickLocalized(c, "name", lang)}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured — bento */}
      {(featured.data?.length ?? 0) > 0 && (
        <>
          <SectionTitle title={t.featured} viewAllTo="/explore" viewAllText={t.viewAll} />
          <div className="px-5">
            <BentoFeatured items={featured.data ?? []} lang={lang} />
          </div>
        </>
      )}

      {/* Trending */}
      <SectionTitle title={t.trending} viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-5 grid grid-cols-2 gap-x-4 gap-y-7">
        {(trending.data ?? []).map((p) => (
          <ProductCard key={p.slug} p={{ ...p, category: p.categories ?? null }} />
        ))}
        {trending.isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-square rounded-2xl skeleton" />
              <div className="h-3 w-2/3 skeleton" />
              <div className="h-3 w-1/3 skeleton" />
            </div>
          ))}
      </div>

      {/* Trust strip — minimal */}
      <section className="px-5 pt-10">
        <div className="surface rounded-2xl p-5 grid grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, label: lang === "my" ? "လုံခြုံသော ငွေပေးချေမှု" : "Secure payments" },
            { icon: Sparkles, label: lang === "my" ? "AI စစ်ဆေး" : "AI verified" },
            { icon: Zap, label: lang === "my" ? "ချက်ချင်းရရှိ" : "Instant delivery" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-start gap-2">
              <Icon className="size-[18px] text-foreground" strokeWidth={1.75} />
              <span className="text-[12px] font-medium text-foreground leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Newest */}
      <SectionTitle title={t.newArrivals} viewAllTo="/explore" viewAllText={t.viewAll} />
      <div className="px-5 grid grid-cols-2 gap-x-4 gap-y-7 pb-16">
        {(newest.data ?? []).map((p) => (
          <ProductCard key={p.slug} p={{ ...p, category: p.categories ?? null }} />
        ))}
      </div>
    </AppShell>
  );
}

function BentoFeatured({
  items,
  lang,
}: {
  items: (ProductCardData & { categories?: ProductCardData["category"] })[];
  lang: "my" | "en";
}) {
  if (items.length === 0) return null;
  const hero = items[0];
  const rest = items.slice(1, 5);
  const heroName = pickLocalized(hero, "name", lang);
  const heroCat = hero.categories ? pickLocalized(hero.categories, "name", lang) : null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <Link
        to="/p/$slug"
        params={{ slug: hero.slug }}
        className="col-span-2 group relative aspect-[16/10] rounded-3xl overflow-hidden bg-muted"
      >
        {hero.thumbnail_url && (
          <img src={hero.thumbnail_url} alt={heroName} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          {heroCat && (
            <div className="text-[11px] uppercase tracking-wider font-medium opacity-80 mb-1">
              {heroCat}
            </div>
          )}
          <div className="flex items-end justify-between gap-3">
            <h3 className="text-[20px] font-semibold leading-tight tracking-tight line-clamp-2 max-w-[80%]">
              {heroName}
            </h3>
            <ArrowUpRight className="size-5 shrink-0 opacity-90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" strokeWidth={2} />
          </div>
        </div>
      </Link>
      {rest.map((p) => (
        <ProductCard key={p.slug} p={{ ...p, category: p.categories ?? null }} />
      ))}
    </div>
  );
}
