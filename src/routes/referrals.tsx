import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ZantroCoin } from "@/components/ZantroCoin";
import { useAuth } from "@/lib/use-auth";
import { useI18n } from "@/lib/i18n";
import { Copy, Share2, Users, Trophy, Crown, Medal, Award } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/referrals")({ component: ReferralPage });

const TIERS = [
  { at: 5,   bonus: 250,   label: "5 friends" },
  { at: 10,  bonus: 700,   label: "10 friends" },
  { at: 50,  bonus: 5000,  label: "50 friends" },
  { at: 100, bonus: 15000, label: "100 friends" },
];

function ReferralPage() {
  const { user } = useAuth();
  const { lang } = useI18n();

  const profile = useQuery({
    queryKey: ["profile-ref", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("profiles").select("referral_code, display_name").eq("id", user!.id).maybeSingle()).data,
  });
  const mine = useQuery({
    queryKey: ["my-referrals", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("referrals")
        .select("id, status, base_coins_awarded, tier_bonus_awarded, created_at")
        .eq("referrer_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const leaderboard = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () =>
      (await supabase.from("referral_leaderboard").select("*").limit(20)).data ?? [],
  });

  const code = profile.data?.referral_code ?? "";
  const link = typeof window !== "undefined" ? `${window.location.origin}/auth?ref=${code}` : "";
  const count = mine.data?.length ?? 0;
  const earned = (mine.data ?? []).reduce((s, r) => s + (r.base_coins_awarded ?? 0) + (r.tier_bonus_awarded ?? 0), 0);

  const copy = async () => {
    await navigator.clipboard.writeText(link || code);
    toast.success(lang === "my" ? "ကူးယူပြီးပါပြီ" : "Copied");
  };
  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try { await navigator.share({ title: "ZANTRO", text: "Join ZANTRO", url: link }); } catch { /* user cancelled */ }
    } else copy();
  };

  if (!user) {
    return (
      <AppShell>
        <Header title="Referrals" showSearch={false} />
        <div className="p-8 text-center">
          <Link to="/auth" search={{ redirect: "/referrals" }} className="text-primary font-bold">
            Sign in to invite friends
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Header title="Referrals" showSearch={false} />

      <section className="relative px-5 pt-6 pb-8 overflow-hidden bg-hero">
        <div className="starfield" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full glass text-[10px] font-semibold uppercase tracking-wider text-cyan">
            <Trophy className="size-3" /> {lang === "my" ? "ဖိတ်ခေါ်ရန် အကန့်အသတ်မရှိ" : "Unlimited referrals"}
          </div>
          <h1 className="mt-3 text-[26px] font-extrabold leading-tight text-gradient-cosmic" style={{ fontFamily: "var(--font-display)" }}>
            {lang === "my" ? "ဖိတ်ပါ။ ZANTRO Coin ရယူပါ။" : "Invite. Earn ZANTRO Coins."}
          </h1>
          <p className="mt-2 text-[13.5px] text-muted-foreground max-w-[42ch]">
            {lang === "my"
              ? "သူငယ်ချင်းတစ်ဦးဖိတ်တိုင်း 50 ZC ရရှိမည်။ ပိုဖိတ်လေ ပိုဆုရလေ။"
              : "Earn 50 ZC for every friend who joins. The more you invite, the more bonuses you unlock."}
          </p>

          <div className="mt-6 surface rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              {lang === "my" ? "သင်၏ ဖိတ်ခေါ်ကုဒ်" : "Your invite code"}
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <div
                className="text-[26px] font-extrabold tracking-[0.18em] text-gradient-cosmic"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {code || "—"}
              </div>
              <div className="flex gap-1.5">
                <button onClick={copy} className="size-9 rounded-full surface flex items-center justify-center hover:border-electric/50" aria-label="Copy">
                  <Copy className="size-4 text-foreground" strokeWidth={2.2} />
                </button>
                <button onClick={share} className="size-9 rounded-full bg-cosmic flex items-center justify-center shadow-glow" aria-label="Share">
                  <Share2 className="size-4 text-white" strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Stat icon={Users} label={lang === "my" ? "ဖိတ်ခေါ်ပြီး" : "Invited"} value={count} />
            <Stat icon={ZantroCoin as never} label={lang === "my" ? "ရရှိပြီး ZC" : "Earned ZC"} value={earned} coin />
          </div>
        </div>
      </section>

      {/* Tier bonuses */}
      <section className="px-5 pt-2">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
          {lang === "my" ? "အပိုဆုလာဘ်များ" : "Tier bonuses"}
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {TIERS.map((t) => {
            const reached = count >= t.at;
            return (
              <div
                key={t.at}
                className={`surface rounded-2xl p-3 ${reached ? "ring-glow" : ""}`}
              >
                <div className="flex items-center gap-2">
                  <ZantroCoin size="sm" />
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-foreground leading-none">+{t.bonus.toLocaleString()} ZC</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{t.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Leaderboard */}
      <section className="px-5 pt-7 pb-12">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <Trophy className="size-3.5 text-gold" strokeWidth={2.4} />
          {lang === "my" ? "ထိပ်တန်း ဖိတ်ခေါ်သူများ" : "Top inviters"}
        </h2>
        <div className="surface rounded-2xl divide-y divide-border/50">
          {(leaderboard.data ?? []).length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {lang === "my" ? "မရှိသေးပါ" : "Be the first on the leaderboard"}
            </div>
          )}
          {(leaderboard.data ?? []).map((row, i) => {
            const Icon = i === 0 ? Crown : i === 1 ? Medal : i === 2 ? Award : null;
            return (
              <div key={(row.user_id as string) + i} className="flex items-center gap-3 px-4 py-3">
                <div
                  className={`size-7 rounded-full flex items-center justify-center text-[12px] font-bold ${
                    i < 3 ? "bg-gold text-gold-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {Icon ? <Icon className="size-3.5" strokeWidth={2.4} /> : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-semibold text-foreground truncate">
                    {row.display_name ?? "User"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {row.referral_count} {lang === "my" ? "ဦး" : "friends"}
                  </div>
                </div>
                <div className="text-[13px] font-bold text-gold tabular-nums">
                  {Number(row.coins_earned ?? 0).toLocaleString()} ZC
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value, coin }: { icon: typeof Users; label: string; value: number; coin?: boolean }) {
  return (
    <div className="surface rounded-2xl p-3 flex items-center gap-2.5">
      {coin ? <ZantroCoin size="sm" /> : (
        <span className="size-9 rounded-xl bg-cosmic flex items-center justify-center shadow-glow">
          <Icon className="size-4 text-white" strokeWidth={2.4} />
        </span>
      )}
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
        <div className="text-[18px] font-extrabold text-foreground leading-tight tabular-nums">{value.toLocaleString()}</div>
      </div>
    </div>
  );
}
