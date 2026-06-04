import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ZantroCoin } from "@/components/ZantroCoin";
import { useAuth } from "@/lib/use-auth";
import { useI18n } from "@/lib/i18n";
import { ArrowDownLeft, ArrowUpRight, Gift, Users, Sparkles } from "lucide-react";

export const Route = createFileRoute("/wallet")({ component: WalletPage });

function WalletPage() {
  const { user } = useAuth();
  const { lang } = useI18n();

  const wallet = useQuery({
    queryKey: ["wallet", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("coin_wallets").select("*").eq("user_id", user!.id).maybeSingle()).data,
  });
  const tx = useQuery({
    queryKey: ["wallet-tx", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase
        .from("coin_transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30)).data ?? [],
  });

  if (!user) {
    return (
      <AppShell>
        <Header title="Wallet" showSearch={false} />
        <div className="p-8 text-center">
          <Link to="/auth" search={{ redirect: "/wallet" }} className="text-primary font-bold">
            Sign in to view your wallet
          </Link>
        </div>
      </AppShell>
    );
  }

  const balance = wallet.data?.balance ?? 0;
  const earned = wallet.data?.lifetime_earned ?? 0;
  const spent = wallet.data?.lifetime_spent ?? 0;

  return (
    <AppShell>
      <Header title="ZANTRO Coin" showSearch={false} />
      <section className="relative px-5 pt-6 pb-8 overflow-hidden bg-hero">
        <div className="starfield" />
        <div className="relative flex flex-col items-center">
          <ZantroCoin size="xl" spin />
          <div className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {lang === "my" ? "လက်ကျန် ZC" : "Balance"}
          </div>
          <div
            className="text-[44px] font-extrabold text-gradient-cosmic tabular-nums leading-none mt-1"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {balance.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-3 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ArrowDownLeft className="size-3 text-success" strokeWidth={2.4} />
              {earned.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <ArrowUpRight className="size-3 text-magenta" strokeWidth={2.4} />
              {spent.toLocaleString()}
            </span>
          </div>
        </div>
      </section>

      <section className="px-5 grid grid-cols-3 gap-3 -mt-2">
        <QuickAction to="/rewards" icon={Gift} label={lang === "my" ? "နေ့စဉ်" : "Daily"} color="var(--cyan)" />
        <QuickAction to="/referrals" icon={Users} label={lang === "my" ? "ဖိတ်" : "Refer"} color="var(--electric)" />
        <QuickAction to="/explore" icon={Sparkles} label={lang === "my" ? "သုံး" : "Redeem"} color="var(--magenta)" />
      </section>

      <section className="px-5 pt-7">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
          {lang === "my" ? "မှတ်တမ်း" : "History"}
        </h2>
        <div className="surface rounded-2xl divide-y divide-border/50">
          {(tx.data ?? []).length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {lang === "my" ? "မှတ်တမ်းမရှိသေးပါ" : "No transactions yet"}
            </div>
          )}
          {(tx.data ?? []).map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <span
                className="size-9 rounded-full flex items-center justify-center"
                style={{
                  background:
                    t.amount >= 0
                      ? "color-mix(in oklab, var(--success) 18%, transparent)"
                      : "color-mix(in oklab, var(--magenta) 18%, transparent)",
                }}
              >
                {t.amount >= 0 ? (
                  <ArrowDownLeft className="size-4 text-success" strokeWidth={2.4} />
                ) : (
                  <ArrowUpRight className="size-4 text-magenta" strokeWidth={2.4} />
                )}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold capitalize text-foreground">
                  {t.description ?? t.kind.replace(/_/g, " ")}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {new Date(t.created_at).toLocaleString()}
                </div>
              </div>
              <div
                className={`text-[14px] font-bold tabular-nums ${t.amount >= 0 ? "text-success" : "text-magenta"}`}
              >
                {t.amount >= 0 ? "+" : ""}
                {t.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

function QuickAction({
  to, icon: Icon, label, color,
}: { to: string; icon: typeof Gift; label: string; color: string }) {
  return (
    <Link
      to={to}
      className="surface rounded-2xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition"
    >
      <span
        className="size-10 rounded-xl flex items-center justify-center"
        style={{ background: `color-mix(in oklab, ${color} 22%, transparent)` }}
      >
        <Icon className="size-4 text-foreground" strokeWidth={2.2} style={{ color }} />
      </span>
      <span className="text-[11px] font-semibold text-foreground">{label}</span>
    </Link>
  );
}
