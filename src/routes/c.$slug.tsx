import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { ChevronLeft, Package } from "lucide-react";

export const Route = createFileRoute("/c/$slug")({
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = useParams({ from: "/c/$slug" });
  const { t, lang } = useI18n();

  const cat = useQuery({
    queryKey: ["cat", slug],
    queryFn: async () => (await supabase.from("categories").select("*").eq("slug", slug).maybeSingle()).data,
  });

  const list = useQuery({
    queryKey: ["cat", slug, "products"],
    queryFn: async () => {
      if (!cat.data?.id) return [];
      const { data } = await supabase
        .from("products")
        .select("id,slug,public_id,like_count,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured")
        .eq("status", "published")
        .eq("category_id", cat.data.id)
        .order("sales_count", { ascending: false })
        .limit(50);
      return (data ?? []) as unknown as ProductCardData[];
    },
    enabled: !!cat.data?.id,
  });

  return (
    <AppShell>
      <Header />
      <div className="px-4 pt-2 pb-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full surface text-[13px] font-semibold text-foreground hover:border-electric/40 transition"
        >
          <ChevronLeft className="size-4" strokeWidth={2.4} /> {lang === "my" ? "နောက်ပြန်" : "Back"}
        </Link>
        {cat.data && (
          <div className="mt-3 glass-strong rounded-3xl p-5">
            <div className="text-3xl">{cat.data.icon}</div>
            <h1 className="font-black text-2xl mt-1">{pickLocalized(cat.data, "name", lang)}</h1>
            <p className="text-sm text-muted-foreground mt-1">{pickLocalized(cat.data, "description", lang)}</p>
          </div>
        )}
      </div>
      <div className="px-4 pb-8">
        {list.data && list.data.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">{list.data.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        ) : list.isLoading ? (
          <div className="grid grid-cols-2 gap-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-64 rounded-3xl bg-card animate-pulse" />)}</div>
        ) : (
          <EmptyState icon={<Package className="size-8" strokeWidth={1.6} />} title={t.empty} />
        )}
      </div>
    </AppShell>
  );
}
