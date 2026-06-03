import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { formatMMK } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({ component: AdminOrders });

function AdminOrders() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => (await supabase.from("orders").select("*,products(name_en,thumbnail_url),payments(*)").order("created_at",{ascending:false}).limit(100)).data ?? [],
  });
  const update = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: string; reason?: string }) => {
      const patch: Record<string, unknown> = { status };
      if (status === "approved") patch.approved_at = new Date().toISOString();
      if (reason) patch.rejection_reason = reason;
      const { error } = await supabase.from("orders").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["admin-orders"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="p-4 space-y-3">
      <h1 className="font-black text-2xl">Orders</h1>
      {q.data?.map((o) => {
        const pay = (o.payments as Array<{ screenshot_url?: string; ai_decision?: string; ai_confidence?: number; transaction_id?: string }>)?.[0];
        return (
          <div key={o.id} className="glass-strong rounded-2xl p-3 space-y-2">
            <div className="flex gap-3 items-start">
              {o.products?.thumbnail_url && <img src={o.products.thumbnail_url} className="size-14 rounded-xl object-cover" alt="" />}
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold">{o.order_number}</div>
                <div className="text-xs text-muted-foreground truncate">{o.products?.name_en}</div>
                <div className="text-xs"><span className="font-bold text-primary">{formatMMK(Number(o.amount))}</span> · {o.status}</div>
                {pay?.ai_decision && <div className="text-[10px] text-muted-foreground">AI: {pay.ai_decision} ({Math.round((pay.ai_confidence ?? 0)*100)}%)</div>}
                {pay?.transaction_id && <div className="text-[10px] text-muted-foreground">TXN: {pay.transaction_id}</div>}
              </div>
            </div>
            {(o.status === "verifying" || o.status === "pending") && (
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => update.mutate({ id: o.id, status: "approved" })}>Approve</Button>
                <Button size="sm" variant="destructive" className="flex-1" onClick={() => update.mutate({ id: o.id, status: "rejected", reason: "Rejected by admin" })}>Reject</Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
