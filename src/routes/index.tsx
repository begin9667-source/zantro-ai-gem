import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { ZantroLogo, ZantroWordmark } from "@/components/ZantroLogo";
import { useI18n } from "@/lib/i18n";
import {
  ArrowRight,
  Sparkles,
  Boxes,
  ShieldCheck,
  CreditCard,
  Zap,
  Lock,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZANTRO — Digital Marketplace" },
      {
        name: "description",
        content:
          "ZANTRO — premium digital marketplace for Myanmar. Products, tools, templates and knowledge in one cosmic ecosystem.",
      },
    ],
  }),
  component: HomePage,
});

const PRODUCT_COLS =
  "id,slug,public_id,like_count,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured,categories(slug,name_my,name_en,icon)";

function HomePage() {
  const { lang } = useI18n();

  const popular = useQuery({
    queryKey: ["home", "popular4"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(PRODUCT_COLS)
        .eq("status", "published")
        .order("sales_count", { ascending: false })
        .limit(4);
      return (data ?? []) as unknown as (ProductCardData & {
        categories: ProductCardData["category"];
      })[];
    },
  });

  const newest = useQuery({
    queryKey: ["home", "newest4"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select(PRODUCT_COLS)
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(4);
      return (data ?? []) as unknown as (ProductCardData & {
        categories: ProductCardData["category"];
      })[];
    },
  });

  const heroDesc =
    lang === "my"
      ? "အရည်အသွေးမြင့် Digital Products များ၊ အသုံးဝင်သော Tools များ၊ အလုပ်အကိုင်လွယ်ကူပြီး မြှင့်တင်ပေးသော Templates များနှင့် တန်ဖိုးရှိသော Knowledge များစွာကို ZANTRO တစ်နေရာတည်းတွင် ဝယ်ယူနိုင်ပါပြီ။"
      : "Premium digital products, powerful tools, productivity-boosting templates and valuable knowledge — all in one ZANTRO ecosystem.";

  const featureCards: { icon: LucideIcon; label_my: string; label_en: string }[] = [
    { icon: Sparkles, label_my: "ခေတ်မီဈေးကွက်", label_en: "Modern marketplace" },
    { icon: Boxes, label_my: "ထုတ်ကုန်စုံလင်", label_en: "Wide selection" },
    { icon: ShieldCheck, label_my: "ယုံကြည်စိတ်ချ", label_en: "Trusted" },
    { icon: CreditCard, label_my: "ပေးချေလွယ်ကူ", label_en: "Easy payments" },
    { icon: Zap, label_my: "ချက်ချင်းရယူ", label_en: "Instant delivery" },
  ];

  const trustCards: { icon: LucideIcon; label_my: string; label_en: string }[] = [
    { icon: Boxes, label_my: "ထုတ်ကုန်စုံလင်", label_en: "Wide selection" },
    { icon: ShieldCheck, label_my: "ယုံကြည်စိတ်ချ", label_en: "Trusted" },
    { icon: CreditCard, label_my: "ပေးချေလွယ်ကူ", label_en: "Easy payments" },
    { icon: Zap, label_my: "ချက်ချင်းရယူ", label_en: "Instant delivery" },
    { icon: Lock, label_my: "လုံခြုံစိတ်ချရ", label_en: "Secure" },
  ];

  return (
    <AppShell>
      <Header showSearch />

      {/* HERO */}
      <section className="relative px-5 pt-6 pb-8 bg-hero overflow-hidden">
        <div className="starfield" />
        <div className="ambient-orb" style={{ width: 360, height: 360, top: -160, right: -100, background: "var(--electric)", opacity: 0.55 }} />
        <div className="ambient-orb" style={{ width: 280, height: 280, top: 60, left: -110, background: "var(--magenta)", opacity: 0.4 }} />

        <div className="relative flex flex-col items-center text-center">
          <ZantroLogo size="xl" glow />
          <div className="mt-3">
            <ZantroWordmark size="lg" />
          </div>

          <h1
            className="mt-5 text-[30px] leading-[1.05] tracking-[0.06em] uppercase"
            style={{
              fontFamily: "var(--font-hero)",
              background:
                "linear-gradient(135deg, oklch(0.78 0.20 240) 0%, oklch(0.70 0.24 270) 40%, oklch(0.64 0.26 295) 70%, oklch(0.72 0.26 320) 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              textShadow:
                "0 0 32px oklch(0.78 0.22 250 / 55%), 0 0 64px oklch(0.68 0.26 295 / 35%), 0 2px 0 oklch(0 0 0 / 40%)",
              filter: "drop-shadow(0 2px 8px oklch(0.32 0.16 280 / 45%))",
            }}
          >
            Digital
            <br />
            Marketplaces
          </h1>

          <p className="mt-5 text-[13.5px] leading-[1.75] text-muted-foreground max-w-[44ch]">
            {heroDesc}
          </p>
        </div>

        {/* 5 premium feature cards */}
        <div className="mt-7 grid grid-cols-5 gap-2">
          {featureCards.map(({ icon: Icon, label_my, label_en }) => (
            <div
              key={label_en}
              className="surface rounded-2xl p-2 flex flex-col items-center gap-1.5 text-center hover:border-electric/40 transition"
            >
              <span
                className="size-9 rounded-xl flex items-center justify-center shadow-glow"
                style={{ background: "var(--gradient-cosmic)" }}
              >
                <Icon className="size-[16px] text-white" strokeWidth={2.2} />
              </span>
              <span className="text-[9.5px] leading-tight font-medium text-foreground/85">
                {lang === "my" ? label_my : label_en}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 1 — Popular (hide if empty) */}
      {(popular.isLoading || (popular.data && popular.data.length > 0)) && (
      <section className="px-5 pt-8">
        <SectionHeader title={lang === "my" ? "ရေပန်းစားသော ထုတ်ကုန်များ" : "Popular products"} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 mt-4">
          {(popular.data ?? []).map((p) => (
            <ProductCard key={p.slug} p={{ ...p, category: p.categories ?? null }} />
          ))}
          {popular.isLoading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-square rounded-2xl skeleton" />
                <div className="h-3 w-2/3 skeleton" />
              </div>
            ))}
        </div>
        <Link
          to="/explore"
          search={{ section: "best" } as never}
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-electric hover:text-cyan transition"
        >
          {lang === "my" ? "နောက်ထပ်ထုတ်ကုန်များ" : "More products"}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </Link>
      </section>
      )}

      {/* Section 2 — New (hide if empty) */}
      {(newest.isLoading || (newest.data && newest.data.length > 0)) && (
      <section className="px-5 pt-10">
        <SectionHeader title={lang === "my" ? "ထုတ်ကုန်သစ်များ" : "New products"} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 mt-4">
          {(newest.data ?? []).map((p) => (
            <ProductCard key={p.slug} p={{ ...p, category: p.categories ?? null }} />
          ))}
        </div>
        <Link
          to="/explore"
          search={{ section: "new" } as never}
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-electric hover:text-cyan transition"
        >
          {lang === "my" ? "နောက်ထပ်ထုတ်ကုန်များ" : "More products"}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </Link>
      </section>
      )}

      {/* Trust indicators (5) */}
      <section className="px-5 pt-12">
        <div className="surface rounded-3xl p-5">
          <div className="grid grid-cols-5 gap-2">
            {trustCards.map(({ icon: Icon, label_my, label_en }) => (
              <div key={label_en} className="flex flex-col items-center text-center gap-2">
                <span
                  className="size-10 rounded-xl flex items-center justify-center"
                  style={{ background: "color-mix(in oklab, var(--primary) 18%, transparent)" }}
                >
                  <Icon className="size-[18px] text-primary-glow" strokeWidth={2} />
                </span>
                <span className="text-[10px] leading-tight font-medium text-foreground/85">
                  {lang === "my" ? label_my : label_en}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand footer */}
      <section className="px-5 pt-14 pb-8 flex flex-col items-center text-center">
        <ZantroLogo size="lg" glow />
        <div className="mt-3">
          <ZantroWordmark size="md" tagline />
        </div>
        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-muted-foreground/70">
          © {new Date().getFullYear()} ZANTRO
        </p>
      </section>
    </AppShell>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="size-1.5 rounded-full bg-cosmic shadow-glow" />
      <h2
        className="text-[17px] font-bold text-foreground tracking-[0.02em]"
        style={{ fontFamily: "var(--font-tech)" }}
      >
        {title}
      </h2>
      <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
    </div>
  );
}
