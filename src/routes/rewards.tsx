import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { ZantroCoin } from "@/components/ZantroCoin";
import { useAuth } from "@/lib/use-auth";
import { useI18n } from "@/lib/i18n";
import { Gift, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/rewards")({ component: RewardsPage });

const DAY_REWARDS = [10, 15, 20, 25, 30, 40, 100];

function RewardsPage() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const qc = useQueryClient();

  const wallet = useQuery({
    queryKey: ["wallet", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("coin_wallets").select("*").eq("user_id", user!.id).maybeSingle()).data,
  });

  const claim = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("claim_daily_reward");
      if (error) throw error;
      return data as { ok: boolean; day?: number; coins?: number; surprise_box?: boolean; reason?: string };
    },
    onSuccess: (res) => {
      if (!res.ok) {
        toast.info(lang === "my" ? "ဒီနေ့ ရရှိပြီးပါပြီ" : "Already claimed today");
        return;
      }
      qc.invalidateQueries({ queryKey: ["wallet"] });
      qc.invalidateQueries({ queryKey: ["wallet-balance"] });
      if (res.surprise_box) {
        toast.success(lang === "my" ? `🎁 Surprise Box! +${res.coins} ZC` : `Surprise Box! +${res.coins} ZC`);
      } else {
        toast.success(`+${res.coins} ZC · Day ${res.day}`);
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) {
    return (
      <AppShell>
        <Header title="Daily Rewards" showSearch={false} />
        <div className="p-8 text-center">
          <Link to="/auth" search={{ redirect: "/rewards" }} className="text-primary font-bold">
            Sign in to claim
          </Link>
        </div>
      </AppShell>
    );
  }

  const streak = wallet.data?.daily_streak ?? 0;
  const lastClaim = wallet.data?.last_daily_claim_at ? new Date(wallet.data.last_daily_claim_at) : null;
  const today = new Date();
  const claimedToday =
    !!lastClaim &&
    lastClaim.getUTCFullYear() === today.getUTCFullYear() &&
    lastClaim.getUTCMonth() === today.getUTCMonth() &&
    lastClaim.getUTCDate() === today.getUTCDate();
  const nextDay = claimedToday ? streak : (streak % 7) + 1;

  return (
    <AppShell>
      <Header title="Daily Rewards" showSearch={false} />

      <section className="relative px-5 pt-6 pb-6 overflow-hidden bg-hero">
        <div className="starfield" />
        <div className="relative">
          <h1 className="text-[24px] font-extrabold text-gradient-cosmic" style={{ fontFamily: "var(--font-display)" }}>
            {lang === "my" ? "နေ့စဉ်ဆုလာဘ်" : "Daily Rewards"}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {lang === "my" ? `လက်ရှိ Streak: ${streak} / 7` : `Current streak: ${streak} / 7`}
          </p>
        </div>
      </section>

      <section className="px-5">
        <div className="grid grid-cols-4 gap-2.5">
          {DAY_REWARDS.map((reward, i) => {
            const day = i + 1;
            const claimed = day <= streak && (day < streak || claimedToday);
            const isNext = !claimedToday && day === nextDay;
            const isBox = day === 7;
            return (
              <div
                key={day}
                className={`relative aspect-[3/4] rounded-2xl p-2.5 flex flex-col items-center justify-between text-center ${
                  isBox ? "col-span-4 aspect-[16/8]" : ""
                } ${isNext ? "ring-glow" : "surface"}`}
                style={isNext ? { background: "var(--card)" } : undefined}
              >
                {claimed && (
                  <span className="absolute top-1.5 right-1.5 size-5 rounded-full bg-success flex items-center justify-center">
                    <Check className="size-3 text-white" strokeWidth={3} />
                  </span>
                )}
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Day {day}
                </div>
                {isBox ? (
                  <Gift className="size-10 text-magenta glow-pulse" strokeWidth={2} />
                ) : (
                  <ZantroCoin size="sm" />
                )}
                <div className="text-[12px] font-bold text-foreground">
                  {isBox ? (lang === "my" ? "Surprise Box" : "Surprise Box") : `+${reward}`}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => claim.mutate()}
          disabled={claim.isPending || claimedToday}
          className="mt-6 w-full h-14 rounded-2xl bg-cosmic text-white font-bold text-[15px] shadow-glow disabled:opacity-50 disabled:shadow-none active:scale-[0.98] transition flex items-center justify-center gap-2"
        >
          <Sparkles className="size-5" strokeWidth={2.4} />
          {claimedToday
            ? (lang === "my" ? "ဒီနေ့ ရရှိပြီး" : "Claimed today")
            : (lang === "my" ? `Day ${nextDay} ဆုလာဘ်ယူရန်` : `Claim Day ${nextDay} reward`)}
        </button>

        <div className="mt-6 surface rounded-2xl p-4 text-[12.5px] text-muted-foreground leading-relaxed">
          <div className="font-bold text-foreground text-[13px] mb-1.5">
            {lang === "my" ? "Surprise Box ပါဝင်နိုင်သည်" : "Surprise Box may contain"}
          </div>
          <ul className="space-y-1 list-disc list-inside">
            <li>{lang === "my" ? "ZANTRO Coin" : "ZANTRO Coins"}</li>
            <li>{lang === "my" ? "Premium ထုတ်ကုန်" : "Premium products"}</li>
            <li>{lang === "my" ? "Discount Coupon" : "Discount coupons"}</li>
            <li>{lang === "my" ? "အခမဲ့ Download" : "Free downloads"}</li>
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
