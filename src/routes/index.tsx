import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { SectionTitle } from "@/components/SectionTitle";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { ArrowRight, ArrowUpRight, Zap, ShieldCheck, Gem, Gift, Users, Sparkles } from "lucide-react";
import { ZantroCoin } from "@/components/ZantroCoin";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zantro — Premium digital products, tools & knowledge" },
      {
        name: "description",
        content:
          "Zantro is a premium digital marketplace for prompts, templates, software, courses and digital assets. Create. Learn. Grow.",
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

  const heroHeadline = lang === "my" ? "ဖန်တီး။ လေ့လာ။ တိုးတက်။" : "Create. Learn. Grow.";
  const heroSubtitle =
    lang === "my"
      ? "Premium digital products, software, templates, prompts, courses နှင့် digital assets များကို ဂြိုဟ်တုတစ်ခုထဲတွင်။"
      : "Premium digital products, software, templates, prompts, courses and digital assets in one ecosystem.";

  return (
    <AppShell>
      <Header />

      {/* COSMIC HERO — DIGITAL MARKETPLACES */}
      <section className="relative px-5 pt-8 pb-10 bg-hero overflow-hidden">
        <div className="starfield" />
        <div className="ambient-orb" style={{ width: 360, height: 360, top: -140, right: -100, background: "var(--electric)", opacity: 0.55 }} />
        <div className="ambient-orb" style={{ width: 280, height: 280, top: 40, left: -110, background: "var(--magenta)", opacity: 0.4 }} />
        <div className="ambient-orb" style={{ width: 220, height: 220, bottom: -80, right: 20, background: "var(--cyan)", opacity: 0.3 }} />

        <div className="relative">
          <div className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full glass text-[11px] font-medium text-foreground/90 mb-5">
            <Sparkles className="size-3 text-cyan" strokeWidth={2.4} />
            {lang === "my" ? "ပရီမီယံ Digital Ecosystem" : "Premium digital ecosystem"}
          </div>
          <h1
            className="font-extrabold text-[34px] leading-[1.02] tracking-[-0.03em] uppercase"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "0.01em" }}
          >
            <span className="text-gradient-cosmic">DIGITAL</span>
            <br />
            <span className="text-gradient-cosmic">MARKETPLACES</span>
          </h1>
          <p className="mt-4 text-[14.5px] leading-[1.6] text-muted-foreground max-w-[44ch]">
            {heroSubtitle}
          </p>
          <div className="mt-6 text-[13px] text-foreground/80 italic font-medium">
            {heroHeadline}
          </div>
          <div className="mt-6 flex items-center gap-2">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-5 h-11 rounded-full font-semibold text-[14px] text-white shadow-glow active:scale-[0.98] transition bg-cosmic"
            >
              {lang === "my" ? "စတင်ရှာဖွေပါ" : "Enter marketplace"}
              <ArrowRight className="size-4" strokeWidth={2.4} />
            </Link>
            <Link
              to="/rewards"
              className="inline-flex items-center gap-1.5 glass px-4 h-11 rounded-full font-medium text-[13px] text-foreground hover:border-electric/50 active:scale-[0.98] transition"
            >
              <Gift className="size-4 text-cyan" strokeWidth={2.2} />
              {lang === "my" ? "နေ့စဉ်ဆုလာဘ်" : "Daily rewards"}
            </Link>
          </div>
        </div>
      </section>

      {/* COIN + REFERRAL QUICK CARDS */}
      <section className="px-5 pt-2 grid grid-cols-2 gap-3">
        <Link
          to="/wallet"
          className="relative surface rounded-2xl p-3.5 overflow-hidden group active:scale-[0.98] transition"
        >
          <div className="ambient-orb" style={{ width: 120, height: 120, top: -40, right: -30, background: "var(--gold)", opacity: 0.45 }} />
          <div className="relative flex items-center gap-2.5">
            <ZantroCoin size="md" />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">ZANTRO Coin</div>
              <div className="text-[15px] font-bold text-foreground leading-tight">
                {lang === "my" ? "သင်၏ Wallet" : "Your wallet"}
              </div>
            </div>
          </div>
        </Link>
        <Link
          to="/referrals"
          className="relative surface rounded-2xl p-3.5 overflow-hidden group active:scale-[0.98] transition"
        >
          <div className="ambient-orb" style={{ width: 120, height: 120, top: -40, right: -30, background: "var(--electric)", opacity: 0.4 }} />
          <div className="relative flex items-center gap-2.5">
            <span className="size-9 rounded-xl bg-cosmic flex items-center justify-center shadow-glow">
              <Users className="size-4 text-white" strokeWidth={2.4} />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Refer & earn</div>
              <div className="text-[15px] font-bold text-foreground leading-tight">
                {lang === "my" ? "50 ZC / လူတစ်ဦး" : "50 ZC / friend"}
              </div>
            </div>
          </div>
        </Link>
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
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full surface text-foreground text-[13px] font-medium hover:border-primary/40 transition"
                >
                  <CategoryIcon slug={c.slug} className="size-[14px] text-primary" strokeWidth={2} />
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

      {/* Trust strip — clean, no backend exposure */}
      <section className="px-5 pt-12">
        <div className="surface rounded-2xl p-5 grid grid-cols-3 gap-4">
          {[
            { icon: Zap, label: lang === "my" ? "လျင်မြန်စွာရရှိ" : "Fast access" },
            { icon: ShieldCheck, label: lang === "my" ? "ယုံကြည်ရသော Platform" : "Trusted platform" },
            { icon: Gem, label: lang === "my" ? "ပရီမီယံ အရည်အသွေး" : "Premium quality" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-start gap-2">
              <span className="size-9 rounded-xl flex items-center justify-center" style={{ background: "color-mix(in oklab, var(--primary) 14%, transparent)" }}>
                <Icon className="size-[18px] text-primary" strokeWidth={2} />
              </span>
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
        className="col-span-2 group relative aspect-[16/10] rounded-3xl overflow-hidden surface"
      >
        {hero.thumbnail_url && (
          <img src={hero.thumbnail_url} alt={heroName} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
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
