import { createFileRoute, useParams, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useI18n, pickLocalized } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { formatMMK } from "@/lib/format";
import { ChevronLeft, Heart, Star, Download, Gem, Zap, ThumbsUp, Share2 } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

import { toast } from "sonner";
import { hapticLight } from "@/lib/telegram";

export const Route = createFileRoute("/p/$slug")({ component: ProductPage });

function ProductPage() {
  const { slug } = useParams({ from: "/p/$slug" });
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();

  const prod = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data } = await supabase.from("products")
        .select("*,categories(name_my,name_en,icon,slug)")
        .eq("slug", slug).eq("status", "published").maybeSingle();
      if (data) await supabase.from("products").update({ views_count: (data.views_count ?? 0) + 1 }).eq("id", data.id);
      return data;
    },
  });

  const fav = useQuery({
    queryKey: ["fav", slug, user?.id],
    enabled: !!user && !!prod.data?.id,
    queryFn: async () => {
      const { data } = await supabase.from("favorites").select("id").eq("user_id", user!.id).eq("product_id", prod.data!.id).maybeSingle();
      return !!data;
    },
  });

  const liked = useQuery({
    queryKey: ["like", prod.data?.id, user?.id],
    enabled: !!user && !!prod.data?.id,
    queryFn: async () => {
      const { data } = await supabase.from("product_likes").select("id").eq("user_id", user!.id).eq("product_id", prod.data!.id).maybeSingle();
      return !!data;
    },
  });

  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!user) { nav({ to: "/auth", search: { redirect: `/p/${slug}` } }); return; }
      if (!prod.data?.id) return;
      if (liked.data) await supabase.from("product_likes").delete().eq("user_id", user.id).eq("product_id", prod.data.id);
      else await supabase.from("product_likes").insert({ user_id: user.id, product_id: prod.data.id });
    },
    onSuccess: () => { hapticLight(); qc.invalidateQueries({ queryKey: ["like", prod.data?.id] }); qc.invalidateQueries({ queryKey: ["product", slug] }); },
  });

  const reviews = useQuery({
    queryKey: ["reviews", prod.data?.id],
    enabled: !!prod.data?.id,
    queryFn: async () => {
      const { data } = await supabase.from("reviews")
        .select("*")
        .eq("product_id", prod.data!.id).eq("is_hidden", false)
        .order("created_at", { ascending: false }).limit(10);
      return data ?? [];
    },
  });

  const toggleFav = useMutation({
    mutationFn: async () => {
      if (!user) { nav({ to: "/auth", search: { redirect: `/p/${slug}` } }); return; }
      if (fav.data) await supabase.from("favorites").delete().eq("user_id", user.id).eq("product_id", prod.data!.id);
      else await supabase.from("favorites").insert({ user_id: user.id, product_id: prod.data!.id });
    },
    onSuccess: () => { hapticLight(); qc.invalidateQueries({ queryKey: ["fav", slug] }); },
  });

  if (prod.isLoading) return <AppShell><Header /><div className="px-4 animate-pulse h-96 bg-card rounded-3xl m-4" /></AppShell>;
  if (!prod.data) return <AppShell><Header /><div className="px-4 text-center py-20 text-muted-foreground">Not found</div></AppShell>;

  const p = prod.data;
  const name = pickLocalized(p, "name", lang);
  const desc = pickLocalized(p, "description", lang);
  const hasDiscount = p.discount_price != null && p.discount_price < p.price;
  const final = p.discount_price ?? p.price;

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else nav({ to: "/" });
  };

  const onShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else { await navigator.clipboard.writeText(url); toast.success(lang === "my" ? "Link ကို Copy ပြီးပါပြီ" : "Link copied"); }
    } catch { /* dismissed */ }
  };

  return (
    <AppShell>
      <Header />
      <div className="px-4 flex items-center justify-between gap-2">
        <button
          onClick={goBack}
          className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface shadow-glow hover:border-electric/40 active:scale-95 transition"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" strokeWidth={2.4} />
          <span className="text-[13px] font-semibold">{lang === "my" ? "နောက်" : "Back"}</span>
        </button>
        <button
          onClick={onShare}
          className="h-10 px-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-95 transition"
          aria-label="Share"
        >
          <Share2 className="size-4" strokeWidth={2.2} />
          <span className="text-[13px] font-semibold">{lang === "my" ? "မျှဝေ" : "Share"}</span>
        </button>
      </div>
      <div className="px-4 mt-3">
        <div className="aspect-[4/3] rounded-3xl overflow-hidden glass-strong relative">
          {p.thumbnail_url ? <img src={p.thumbnail_url} alt={name} className="size-full object-cover" /> : <div className="size-full flex items-center justify-center"><CategoryIcon slug={p.categories?.slug} className="size-20 text-primary/60" strokeWidth={1.4} /></div>}
          <button onClick={() => toggleFav.mutate()} className="absolute top-3 right-3 size-10 glass rounded-full flex items-center justify-center">
            <Heart className={`size-5 ${fav.data ? "fill-destructive text-destructive" : ""}`} />
          </button>
        </div>
      </div>
      <div className="px-4 mt-4 space-y-3">
        {p.categories && (<Link to="/c/$slug" params={{ slug: p.categories.slug }} className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-primary font-bold"><CategoryIcon slug={p.categories.slug} className="size-3.5" strokeWidth={2.4} /> {pickLocalized(p.categories, "name", lang)}</Link>)}

        <h1 className="font-black text-2xl leading-tight">{name}</h1>
        {p.public_id && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-foreground/85 surface px-2.5 py-1 rounded-full w-fit">
            ID · {p.public_id}
          </div>
        )}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {p.rating_count > 0 && <span className="inline-flex items-center gap-1"><Star className="size-3 fill-gold text-gold" /> {p.rating_avg.toFixed(1)} ({p.rating_count})</span>}
          <span>· {p.sales_count} {t.sales}</span>
          <button onClick={() => toggleLike.mutate()} className="inline-flex items-center gap-1 hover:text-foreground transition">
            <ThumbsUp className={`size-3 ${liked.data ? "fill-electric text-electric" : ""}`} strokeWidth={2.2} />
            <span className="font-semibold tabular-nums">{p.like_count ?? 0}</span>
          </button>
          {p.version && <span>· v{p.version}</span>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-black text-3xl text-primary">{formatMMK(final)}</span>
          {hasDiscount && <span className="text-sm text-muted-foreground line-through">{formatMMK(p.price)}</span>}
          {hasDiscount && <span className="text-xs font-bold bg-gold text-gold-foreground px-2 py-0.5 rounded-full">-{Math.round(100 - (p.discount_price! / p.price) * 100)}%</span>}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="surface rounded-2xl p-2.5 text-center"><Zap className="size-4 mx-auto text-primary" /><div className="text-[10px] font-semibold mt-1">{lang === "my" ? "လျင်မြန်" : "Fast access"}</div></div>
          <div className="surface rounded-2xl p-2.5 text-center"><Download className="size-4 mx-auto text-primary" /><div className="text-[10px] font-semibold mt-1">{p.download_limit}× {t.download}</div></div>
          <div className="surface rounded-2xl p-2.5 text-center"><Gem className="size-4 mx-auto text-primary" /><div className="text-[10px] font-semibold mt-1">{lang === "my" ? "ပရီမီယံ" : "Premium"}</div></div>
        </div>
        <div className="glass-strong rounded-2xl p-4">
          <h2 className="font-bold text-sm mb-2">{t.description}</h2>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">{desc || pickLocalized(p, "short_description", lang)}</p>
        </div>
        {reviews.data && reviews.data.length > 0 && (
          <div className="glass-strong rounded-2xl p-4">
            <h2 className="font-bold text-sm mb-3">{t.reviews}</h2>
            <div className="space-y-3">
              {reviews.data.map((r) => (
                <div key={r.id} className="border-b border-border pb-3 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="size-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">U</div>
                    <div className="text-xs font-semibold">Verified buyer</div>
                    <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="size-3 fill-gold text-gold" />)}</div>
                  </div>
                  {r.title && <div className="font-semibold text-sm mt-1">{r.title}</div>}
                  {r.body && <p className="text-xs text-muted-foreground mt-1">{r.body}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="fixed bottom-24 inset-x-0 px-4 z-40">
        <Button size="lg" className="w-full rounded-2xl shadow-glow font-bold text-base h-14" onClick={() => { hapticLight(); user ? nav({ to: "/checkout/$productId", params: { productId: p.id } }) : nav({ to: "/auth", search: { redirect: `/p/${slug}` } }); }}>
          {t.buyNow} · {formatMMK(final)}
        </Button>
      </div>
      <div className="h-20" />
    </AppShell>
  );
}
