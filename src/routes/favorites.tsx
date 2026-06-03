import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { Heart } from "lucide-react";


export const Route = createFileRoute("/favorites")({ component: FavoritesPage });

function FavoritesPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["favorites", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("favorites").select("products(slug,name_my,name_en,short_description_my,short_description_en,thumbnail_url,price,discount_price,rating_avg,rating_count,is_featured)").order("created_at", { ascending: false });
      return (data ?? []).map((f) => f.products).filter(Boolean) as unknown as ProductCardData[];
    },
  });

  if (!user) return <AppShell><Header title={t.favorites} /><div className="p-8 text-center"><Link to="/auth" search={{ redirect: "/favorites" }} className="text-primary font-bold">{t.signIn}</Link></div></AppShell>;

  return (
    <AppShell>
      <Header title={t.favorites} />
      <div className="px-4">
        {q.data && q.data.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">{q.data.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        ) : q.isLoading ? <div className="text-center py-12 text-muted-foreground text-sm">{t.loading}</div> : <EmptyState icon={<Heart className="size-8" strokeWidth={1.6} />} title={t.empty} />}
      </div>
    </AppShell>
  );
}
