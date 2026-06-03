import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { formatMMK } from "@/lib/format";
import { uploadScreenshot } from "@/lib/uploads";
import { verifyPaymentScreenshot } from "@/lib/payments.functions";
import { getSignedDownload } from "@/lib/downloads.functions";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Clock, XCircle, Upload, Download, ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/order/$id")({ component: OrderPage });

function OrderPage() {
  const { id } = useParams({ from: "/order/$id" });
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const qc = useQueryClient();
  const verifyFn = useServerFn(verifyPaymentScreenshot);
  const downloadFn = useServerFn(getSignedDownload);

  const [sender, setSender] = useState("");
  const [phone, setPhone] = useState("");
  const [txnId, setTxnId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const order = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("*,products(*,categories(*))").eq("id", id).maybeSingle();
      return data;
    },
    refetchInterval: 4000,
  });

  const payment = useQuery({
    queryKey: ["payment", id],
    queryFn: async () => (await supabase.from("payments").select("*").eq("order_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle()).data,
    refetchInterval: 4000,
  });

  const files = useQuery({
    queryKey: ["files", order.data?.product_id],
    enabled: order.data?.status === "approved" && !!order.data?.product_id,
    queryFn: async () => (await supabase.from("product_files").select("id,file_name,file_size_bytes,mime_type").eq("product_id", order.data!.product_id)).data ?? [],
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user || !order.data) return;
    setSubmitting(true);
    try {
      const path = await uploadScreenshot(file, user.id);
      const methodRaw = (order.data.product_snapshot as { method?: string } | null)?.method ?? "kbzpay";
      const methodMap: Record<string, "kbz_pay" | "wave_pay" | "aplus_wallet" | "uab_pay" | "manual"> = { kbzpay: "kbz_pay", wavepay: "wave_pay", aya: "aplus_wallet", uab: "uab_pay" };
      const method = methodMap[methodRaw] ?? "manual";
      const { data: pay, error } = await supabase.from("payments").insert({
        order_id: id, user_id: user.id,
        method,
        sender_name: sender, sender_phone: phone, transaction_id: txnId,
        amount: order.data.amount, screenshot_url: path,
        paid_at: new Date().toISOString(),
      }).select().single();
      if (error) throw error;
      await supabase.from("orders").update({ status: "verifying" }).eq("id", id);
      qc.invalidateQueries({ queryKey: ["order", id] });
      toast.info(t.verifying);
      const verdict = await verifyFn({ data: {
        order_id: id, payment_id: pay.id, screenshot_path: path,
        expected_amount: Number(order.data.amount), method: methodRaw,
      }});
      if (verdict.decision === "approved") toast.success(t.orderApproved);
      else if (verdict.decision === "rejected") toast.error(t.orderRejected);
      else toast.info(lang === "my" ? "Admin စစ်ဆေးနေပါမည်" : "Pending admin review");
      qc.invalidateQueries({ queryKey: ["order", id] });
      qc.invalidateQueries({ queryKey: ["payment", id] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setSubmitting(false); }
  };

  const download = async (fileId: string) => {
    try {
      const r = await downloadFn({ data: { order_id: id, product_file_id: fileId } });
      window.open(r.url, "_blank");
    } catch (e) { toast.error((e as Error).message); }
  };

  if (!user) return <AppShell><Header /><div className="p-8 text-center"><Link to="/auth" search={{ redirect: `/order/${id}` }} className="text-primary font-bold">{t.signIn}</Link></div></AppShell>;
  if (order.isLoading) return <AppShell><Header /><div className="p-8 text-center text-muted-foreground">{t.loading}</div></AppShell>;
  if (!order.data) return <AppShell><Header /><div className="p-8 text-center">Not found</div></AppShell>;

  const o = order.data;
  const statusBadge: Record<string, { icon: typeof Clock; label: string; cls: string }> = {
    awaiting_payment: { icon: Clock, label: t.pendingPayment, cls: "bg-warning/20 text-warning" },
    pending: { icon: Clock, label: t.pendingPayment, cls: "bg-warning/20 text-warning" },
    verifying: { icon: Clock, label: t.verifying, cls: "bg-primary/20 text-primary" },
    approved: { icon: CheckCircle2, label: t.orderApproved, cls: "bg-success/20 text-success" },
    rejected: { icon: XCircle, label: t.orderRejected, cls: "bg-destructive/20 text-destructive" },
    cancelled: { icon: XCircle, label: "Cancelled", cls: "bg-muted text-muted-foreground" },
    refunded: { icon: XCircle, label: "Refunded", cls: "bg-muted text-muted-foreground" },
  };
  const sb = statusBadge[o.status] ?? statusBadge.pending;
  const SIcon = sb.icon;

  return (
    <AppShell>
      <Header />
      <div className="px-4">
        <Link to="/orders" className="inline-flex items-center gap-1 text-xs text-muted-foreground"><ChevronLeft className="size-3" /> {t.yourOrders}</Link>
      </div>
      <div className="px-4 pt-3 space-y-4">
        <div className="glass-strong rounded-3xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{t.orderNumber}</div>
          <div className="font-black text-lg">{o.order_number}</div>
          <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full mt-2 ${sb.cls}`}>
            <SIcon className="size-3.5" /> {sb.label}
          </div>
          {o.rejection_reason && <div className="mt-2 text-xs text-destructive">{o.rejection_reason}</div>}
        </div>
        {o.products && (
          <div className="glass-strong rounded-3xl p-4 flex gap-3 items-center">
            {o.products.thumbnail_url && <img src={o.products.thumbnail_url} className="size-16 rounded-2xl object-cover" alt="" />}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm line-clamp-2">{pickLocalized(o.products, "name", lang)}</div>
              <div className="text-primary font-black text-lg">{formatMMK(Number(o.amount))}</div>
            </div>
          </div>
        )}

        {o.status === "approved" && files.data && files.data.length > 0 && (
          <div className="glass-strong rounded-3xl p-4 space-y-3">
            <h3 className="font-bold text-sm">{t.download}</h3>
            {files.data.map((f) => (
              <button key={f.id} onClick={() => download(f.id)} className="w-full flex items-center justify-between gap-2 bg-muted rounded-2xl p-3 active:scale-95 transition">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{f.file_name}</div>
                  {f.file_size_bytes && <div className="text-[10px] text-muted-foreground">{(Number(f.file_size_bytes) / 1024 / 1024).toFixed(2)} MB</div>}
                </div>
                <Download className="size-5 text-primary shrink-0" />
              </button>
            ))}
          </div>
        )}

        {payment.data && (
          <div className="glass-strong rounded-3xl p-4 space-y-2">
            <h3 className="font-bold text-sm">{t.extractedInfo}</h3>
            {payment.data.ai_decision && <div className="text-xs">AI: <span className="font-bold">{payment.data.ai_decision}</span> ({Math.round((payment.data.ai_confidence ?? 0) * 100)}%)</div>}
            {payment.data.transaction_id && <div className="text-xs text-muted-foreground">TXN: {payment.data.transaction_id}</div>}
            {payment.data.sender_name && <div className="text-xs text-muted-foreground">{t.senderName}: {payment.data.sender_name}</div>}
          </div>
        )}

        {(o.status === "awaiting_payment" || o.status === "pending" || (o.status === "rejected" && !payment.data)) && (
          <form onSubmit={submit} className="glass-strong rounded-3xl p-4 space-y-3">
            <h3 className="font-bold text-sm">{t.uploadScreenshot}</h3>
            <div>
              <Label>{t.senderName}</Label>
              <Input value={sender} onChange={(e) => setSender(e.target.value)} required />
            </div>
            <div>
              <Label>{t.senderPhone}</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <Label>{t.transactionId}</Label>
              <Input value={txnId} onChange={(e) => setTxnId(e.target.value)} />
            </div>
            <div>
              <Label>{t.uploadScreenshot}</Label>
              <label className="mt-1 flex items-center justify-center gap-2 h-32 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:bg-muted transition">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
                {file ? <div className="text-xs font-semibold text-primary">{file.name}</div> : <><Upload className="size-5 text-muted-foreground" /><span className="text-xs text-muted-foreground">{lang === "my" ? "ဖိုင်ရွေးပါ" : "Choose image"}</span></>}
              </label>
            </div>
            <Button type="submit" disabled={submitting || !file} size="lg" className="w-full rounded-2xl h-14 font-bold">
              {submitting ? t.verifying : t.submit}
            </Button>
          </form>
        )}
      </div>
      <div className="h-10" />
    </AppShell>
  );
}
