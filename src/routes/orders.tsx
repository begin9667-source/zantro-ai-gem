import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { formatMMK } from "@/lib/format";
import { ChevronRight, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/orders")({ component: OrdersPage });

function OrdersPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("orders").select("*,products(name_my,name_en,thumbnail_url,slug)").order("created_at", { ascending: false })).data ?? [],
  });

  if (!user) return <AppShell><Header title={t.yourOrders} /><div className="p-8 text-center"><Link to="/auth" search={{ redirect: "/orders" }} className="text-primary font-bold">{t.signIn}</Link></div></AppShell>;

  return (
    <AppShell>
      <Header title={t.yourOrders} />
      <div className="px-4 space-y-3">
        {q.data && q.data.length > 0 ? q.data.map((o) => (
          <Link key={o.id} to="/order/$id" params={{ id: o.id }} className="glass-strong rounded-2xl p-3 flex gap-3 items-center active:scale-95 transition">
            {o.products?.thumbnail_url && <img src={o.products.thumbnail_url} className="size-14 rounded-xl object-cover" alt="" />}
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-muted-foreground">{o.order_number}</div>
              <div className="font-bold text-sm truncate">{o.products ? pickLocalized(o.products, "name", lang) : ""}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-primary font-bold text-sm">{formatMMK(Number(o.amount))}</span>
                <StatusPill status={o.status} />
              </div>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        )) : q.isLoading ? <div className="text-center py-12 text-muted-foreground text-sm">{t.loading}</div> : <EmptyState icon={<ShoppingBag className="size-8" strokeWidth={1.6} />} title={t.noOrders} />}
      </div>
    </AppShell>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    awaiting_payment: "bg-warning/20 text-warning",
    pending: "bg-warning/20 text-warning",
    verifying: "bg-primary/20 text-primary",
    approved: "bg-success/20 text-success",
    rejected: "bg-destructive/20 text-destructive",
  };
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${map[status] ?? "bg-muted text-muted-foreground"}`}>{status}</span>;
}
