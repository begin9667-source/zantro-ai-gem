import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatMMK } from "@/lib/format";

export const Route = createFileRoute("/admin/")({ component: AdminHome });

function AdminHome() {
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [orders, products, users, revenue] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("amount").eq("status", "approved"),
      ]);
      const totalRev = (revenue.data ?? []).reduce((s, o) => s + Number(o.amount), 0);
      return { orders: orders.count ?? 0, products: products.count ?? 0, users: users.count ?? 0, revenue: totalRev };
    },
  });

  const pending = useQuery({
    queryKey: ["admin-pending"],
    queryFn: async () => (await supabase.from("orders").select("*,products(name_en)").in("status", ["verifying","pending","awaiting_payment"]).order("created_at",{ascending:false}).limit(10)).data ?? [],
  });

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Card label="Revenue" value={stats.data ? formatMMK(stats.data.revenue) : "—"} />
        <Card label="Orders" value={stats.data?.orders ?? 0} />
        <Card label="Products" value={stats.data?.products ?? 0} />
        <Card label="Users" value={stats.data?.users ?? 0} />
      </div>
      <div className="glass-strong rounded-2xl p-4">
        <h2 className="font-black text-lg mb-3">Pending verification</h2>
        <div className="space-y-2">
          {pending.data?.map((o) => (
            <a key={o.id} href={`/admin/orders`} className="block bg-muted rounded-xl p-3">
              <div className="text-xs font-bold">{o.order_number}</div>
              <div className="text-xs text-muted-foreground">{o.products?.name_en} · {o.status}</div>
            </a>
          ))}
          {(pending.data ?? []).length === 0 && <div className="text-sm text-muted-foreground">All clear ✨</div>}
        </div>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="glass-strong rounded-2xl p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-black text-2xl mt-1">{value}</div>
    </div>
  );
}
