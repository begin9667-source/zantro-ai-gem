import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatMMK } from "@/lib/format";

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

function AdminProducts() {
  const q = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => (await supabase.from("products").select("*,categories(name_en)").order("created_at",{ascending:false})).data ?? [],
  });
  return (
    <div className="p-4 space-y-2">
      <h1 className="font-black text-2xl">Products</h1>
      {q.data?.map((p) => (
        <div key={p.id} className="glass-strong rounded-2xl p-3 flex gap-3 items-center">
          {p.thumbnail_url && <img src={p.thumbnail_url} className="size-14 rounded-xl object-cover" alt="" />}
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm truncate">{p.name_en}</div>
            <div className="text-xs text-muted-foreground">{p.categories?.name_en} · {p.status}</div>
          </div>
          <div className="text-right">
            <div className="font-bold text-primary">{formatMMK(Number(p.price))}</div>
            <div className="text-[10px] text-muted-foreground">{p.sales_count} sales</div>
          </div>
        </div>
      ))}
    </div>
  );
}
