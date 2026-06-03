import { createFileRoute, useParams, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { formatMMK } from "@/lib/format";
import { Copy, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout/$productId")({ component: Checkout });

type PayMethod = { id: string; name: string; account_name: string; account_number: string; color: string; instructions_my: string; instructions_en: string };

function Checkout() {
  const { productId } = useParams({ from: "/checkout/$productId" });
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const [methodId, setMethodId] = useState<string>("kbzpay");

  if (!user) { nav({ to: "/auth", search: { redirect: `/checkout/${productId}` } }); return null; }

  const prod = useQuery({
    queryKey: ["checkout", productId],
    queryFn: async () => (await supabase.from("products").select("*").eq("id", productId).maybeSingle()).data,
  });

  const methods = useQuery({
    queryKey: ["settings", "payment_methods"],
    queryFn: async () => {
      const { data } = await supabase.from("settings").select("value").eq("key", "payment_methods").maybeSingle();
      return (data?.value ?? []) as unknown as PayMethod[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!prod.data) throw new Error("no product");
      const amount = prod.data.discount_price ?? prod.data.price;
      const { data, error } = await supabase.from("orders").insert({
        user_id: user.id,
        product_id: prod.data.id,
        amount,
        currency: prod.data.currency,
        status: "awaiting_payment",
        product_snapshot: { name_en: prod.data.name_en, name_my: prod.data.name_my, price: prod.data.price, thumbnail_url: prod.data.thumbnail_url, method: methodId },
      }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (o) => nav({ to: "/order/$id", params: { id: o.id } }),
    onError: (e) => toast.error((e as Error).message),
  });

  if (prod.isLoading || methods.isLoading) return <AppShell><Header /><div className="p-8 text-center text-muted-foreground">{t.loading}</div></AppShell>;
  if (!prod.data) return <AppShell><Header /><div className="p-8 text-center">Not found</div></AppShell>;

  const final = prod.data.discount_price ?? prod.data.price;
  const sel = methods.data?.find((m) => m.id === methodId);

  return (
    <AppShell>
      <Header title={t.checkout} />
      <div className="px-4">
        <Link to="/p/$slug" params={{ slug: prod.data.slug }} className="inline-flex items-center gap-1 text-xs text-muted-foreground"><ChevronLeft className="size-3" /> {pickLocalized(prod.data, "name", lang)}</Link>
      </div>
      <div className="px-4 pt-3 space-y-4">
        <div className="glass-strong rounded-3xl p-4 flex gap-3 items-center">
          {prod.data.thumbnail_url && <img src={prod.data.thumbnail_url} className="size-16 rounded-2xl object-cover" alt="" />}
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm line-clamp-2">{pickLocalized(prod.data, "name", lang)}</div>
            <div className="text-primary font-black text-lg">{formatMMK(final)}</div>
          </div>
        </div>
        <div>
          <h2 className="font-bold text-sm mb-2 px-1">{t.paymentMethod}</h2>
          <div className="grid grid-cols-2 gap-2">
            {(methods.data ?? []).map((m) => (
              <button key={m.id} onClick={() => setMethodId(m.id)} className={`glass-strong rounded-2xl p-3 text-left border-2 ${methodId === m.id ? "border-primary" : "border-transparent"}`}>
                <div className="text-xs font-bold" style={{ color: m.color }}>{m.name}</div>
                <div className="text-[10px] text-muted-foreground">{m.account_number}</div>
              </button>
            ))}
          </div>
        </div>
        {sel && (
          <div className="glass-strong rounded-3xl p-4 space-y-3">
            <h3 className="font-bold text-sm">{t.paymentSentTo}</h3>
            <div className="bg-muted rounded-2xl p-3 space-y-2">
              <Row label={t.accountName} value={sel.account_name} />
              <Row label={t.accountNumber} value={sel.account_number} copy />
              <Row label={t.total} value={formatMMK(final)} copy text={String(final)} />
            </div>
            <p className="text-xs text-muted-foreground">{lang === "my" ? sel.instructions_my : sel.instructions_en}</p>
          </div>
        )}
        <Button onClick={() => create.mutate()} disabled={create.isPending} size="lg" className="w-full rounded-2xl h-14 font-bold">
          {create.isPending ? t.loading : t.checkout + " · " + formatMMK(final)}
        </Button>
      </div>
      <div className="h-10" />
    </AppShell>
  );
}

function Row({ label, value, copy, text }: { label: string; value: string; copy?: boolean; text?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="flex items-center gap-2">
        <div className="text-sm font-bold">{value}</div>
        {copy && <button onClick={() => { navigator.clipboard.writeText(text ?? value); toast.success("Copied"); }}><Copy className="size-3 text-muted-foreground" /></button>}
      </div>
    </div>
  );
}
