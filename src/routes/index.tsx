import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { SectionTitle } from "@/components/SectionTitle";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useI18n, pickLocalized } from "@/lib/i18n";
import {
  Compass,
  Store,
  ShieldCheck,
  Sparkles,
  Download,
  Megaphone,
  ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zantro — Myanmar's Digital Marketplace" },
      {
        name: "description",
        content:
          "Buy and sell prompts, templates, software, courses and digital products in Myanmar. Secure payments with KBZPay, Wave, AYA and UAB.",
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
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(name_my,name_en,icon)",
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
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured",
        )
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
        .select(
          "slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured",
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6);
      return (data ?? []) as unknown as ProductCardData[];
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

  const announce = useQuery({
    queryKey: ["home", "announce"],
    queryFn: async () => {
      const { data } = await supabase
        .from("announcements")
        .select("*")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const heroHeadline =
    lang === "my" ? "မြန်မာ၏ Digital Marketplace" : "Myanmar's Digital Marketplace";
  const heroSubtitle =
    lang === "my"
      ? "Prompt, Template, Software, Course နှင့် ဒစ်ဂျစ်တယ်ထုတ်ကုန်များ ဝယ်ယူ၊ ရောင်းချနိုင်သည်။ KBZPay, Wave, AYA, UAB ဖြင့် လုံခြုံစွာ ငွေပေးချေပါ။"
      : "Buy and sell prompts, templates, software, courses and digital products. Pay securely with KBZPay, Wave, AYA and UAB.";

  return (
    <AppShell>
      <Header subtitle={lang === "my" ? "ဒစ်ဂျစ်တယ်ဈေး" : "Digital Marketplace"} />

      {/* Hero */}
      <section className="px-5 pt-5 pb-2">
        <div className="relative rounded-[28px] overflow-hidden p-6 bg-gradient-to-br from-primary via-primary to-[oklch(0.32_0.08_185)] text-primary-foreground shadow-glow border border-gold/15">
          <div className="pointer-events-none absolute -right-10 -bottom-12 size-48 rounded-full bg-gold/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 -top-12 size-40 rounded-full bg-primary-glow/40 blur-3xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm text-primary-foreground/95 text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full mb-3 border border-white/15">
              <ShieldCheck className="size-3" strokeWidth={2.5} />
              {lang === "my" ? "ယုံကြည်စိတ်ချရသော ဈေး" : "Trusted Marketplace"}
            </div>
            <h1
              className="font-black text-[28px] sm:text-[32px] leading-[1.1] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {heroHeadline}
            </h1>
            <p className="text-[13px] leading-relaxed opacity-85 mt-2.5 max-w-[34ch]">
              {heroSubtitle}
            </p>
            <div className="mt-5 flex items-center gap-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 bg-gold text-gold-foreground px-4 py-2.5 rounded-2xl font-bold text-sm shadow-gold hover:brightness-105 active:scale-[0.98] transition"
              >
                <Compass className="size-4" strokeWidth={2.4} />
                {lang === "my" ? "ဈေးကို ရှာဖွေ" : "Explore Marketplace"}
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-sm text-primary-foreground px-4 py-2.5 rounded-2xl font-semibold text-sm hover:bg-white/15 active:scale-[0.98] transition"
              >
                <Store className="size-4" strokeWidth={2.2} />
                {lang === "my" ? "ရောင်းမည်" : "Start Selling"}
              </Link>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { icon: ShieldCheck, label: lang === "my" ? "လုံခြုံသော ငွေပေးချေမှု" : "Secure Payments" },
            { icon: Sparkles, label: lang === "my" ? "AI စစ်ဆေး" : "AI Verified" },
            { icon: Download, label: lang === "my" ? "ချက်ချင်းရရှိ" : "Instant Delivery" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="glass rounded-2xl px-2.5 py-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-foreground/85"
            >
              <Icon className="size-3.5 text-primary shrink-0" strokeWidth={2.2} />
              <span className="truncate leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {announce.data && (
        <div className="px-5 mt-4">
          <div className="glass-strong rounded-2xl p-3 flex gap-3 items-start border border-gold/20">
            <div className="size-9 rounded-xl bg-gold/15 text-gold flex items-center justify-center shrink-0">
              <Megaphone className="size-4" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 pt-0.5">
              <div className="font-bold text-sm leading-tight">
                {lang === "my" ? announce.data.title_my : announce.data.title_en}
              </div>
              {(announce.data.body_my || announce.data.body_en) && (
                <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                  {lang === "my" ? announce.data.body_my : announce.data.body_en}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      <SectionTitle
        title={t.categories}
        accent={lang === "my" ? "ရှာဖွေရန်" : "Browse"}
        viewAllTo="/explore"
        viewAllText={t.viewAll}
      />
      <div className="px-5 grid grid-cols-3 gap-2.5">
        {(cats.data ?? []).map((c) => (
          <Link
            key={c.id}
            to="/c/$slug"
            params={{ slug: c.slug }}
            className="group glass-strong rounded-2xl p-3 flex flex-col items-start gap-2 shadow-soft border border-border/40 hover:border-primary/40 active:scale-[0.97] transition-all"
          >
            <div className="size-10 rounded-xl bg-primary/12 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <CategoryIcon slug={c.slug} className="size-[18px]" strokeWidth={2} />
            </div>
            <div className="min-w-0 w-full">
              <div className="text-[12.5px] font-semibold leading-tight line-clamp-2">
                {pickLocalized(c, "name", lang)}
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-0.5">
                {lang === "my" ? "ကြည့်ရန်" : "Browse"}
                <ChevronRight className="size-2.5" strokeWidth={2.5} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Featured */}
      <SectionTitle
        title={t.featured}
        accent={lang === "my" ? "ရွေးချယ်ထား" : "Hand-picked"}
        viewAllTo="/explore"
        viewAllText={t.viewAll}
      />
      <div className="px-5 overflow-x-auto -mx-1 hide-scrollbar">
        <div className="flex gap-3 px-1 pb-1">
          {(featured.data ?? []).map((p) => (
            <div key={p.slug} className="w-44 shrink-0">
              <ProductCard p={{ ...p, category: p.categories ?? null }} size="sm" />
            </div>
          ))}
          {featured.isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-44 h-56 shrink-0 glass-strong rounded-3xl animate-pulse" />
            ))}
        </div>
      </div>

      {/* Trending */}
      <SectionTitle
        title={t.trending}
        accent={lang === "my" ? "လူကြိုက်များ" : "Hot"}
        viewAllTo="/explore"
        viewAllText={t.viewAll}
      />
      <div className="px-5 grid grid-cols-2 gap-3">
        {(trending.data ?? []).map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>

      {/* Newest */}
      <SectionTitle
        title={t.newArrivals}
        accent={lang === "my" ? "အသစ်" : "Fresh"}
        viewAllTo="/explore"
        viewAllText={t.viewAll}
      />
      <div className="px-5 grid grid-cols-2 gap-3 pb-12">
        {(newest.data ?? []).map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </AppShell>
  );
}
