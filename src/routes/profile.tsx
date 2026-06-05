import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";
import { ZantroCoin } from "@/components/ZantroCoin";
import {
  LogOut, Globe, Moon, Sun, Crown, ShoppingBag, Heart, Shield,
  Send, Phone, Wallet, Users, Gift, CheckCircle2, AlertCircle, Pencil, Settings as SettingsIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { ReactNode } from "react";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const nav = useNavigate();

  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle()).data,
  });
  const wallet = useQuery({
    queryKey: ["wallet-balance", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("coin_wallets").select("balance").eq("user_id", user!.id).maybeSingle()).data?.balance ?? 0,
  });
  const role = useQuery({
    queryKey: ["role", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("user_roles").select("role").eq("user_id", user!.id)).data ?? [],
  });
  const isStaff = (role.data ?? []).some((r) => ["super_admin", "admin", "moderator"].includes(r.role));

  if (!user)
    return (
      <AppShell>
        <Header title={t.profile} />
        <div className="p-8 text-center">
          <Link to="/auth" search={{ redirect: "/profile" }} className="text-primary font-bold">
            {t.signIn}
          </Link>
        </div>
      </AppShell>
    );

  const p = profile.data;
  const completion = p?.profile_completion_percent ?? 0;
  const isActivated = p?.is_activated ?? false;

  return (
    <AppShell>
      <Header title={t.profile} />
      <div className="px-4 space-y-4">
        <div className="relative glass-strong rounded-3xl p-5 text-center overflow-hidden">
          <div className="ambient-orb" style={{ width: 220, height: 220, top: -90, right: -60, background: "var(--primary)", opacity: 0.45 }} />
          <div className="relative">
            <div className="size-20 rounded-full bg-cosmic mx-auto flex items-center justify-center text-white font-black text-3xl shadow-glow">
              {p?.avatar_url ? (
                <img src={p.avatar_url} className="size-full rounded-full object-cover" alt="" />
              ) : (
                (p?.display_name?.[0] ?? user.email?.[0] ?? "Z").toUpperCase()
              )}
            </div>
            <div className="font-black text-lg mt-3">{p?.display_name ?? user.email}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
            {p?.is_vip && (
              <div className="inline-flex items-center gap-1 text-[10px] font-bold bg-gold/20 text-gold px-2 py-1 rounded-full mt-2">
                <Crown className="size-3" /> VIP
              </div>
            )}
            <div className="flex justify-around mt-4 pt-4 border-t border-border">
              <Stat icon={Wallet} label="ZC" value={wallet.data ?? 0} link="/wallet" />
              <Stat icon={ShoppingBag} label={t.orders} value={0} link="/orders" />
              <Stat icon={Heart} label={t.favorites} value={0} link="/favorites" />
            </div>
          </div>
        </div>

        {/* Profile completion */}
        <div className="surface rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                {lang === "my" ? "ပရိုဖိုင် ပြည့်စုံမှု" : "Profile completion"}
              </div>
              <div className="text-[18px] font-extrabold text-foreground tabular-nums leading-tight">{completion}%</div>
            </div>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full ${isActivated ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
              {isActivated ? <CheckCircle2 className="size-3" /> : <AlertCircle className="size-3" />}
              {isActivated ? "Activated" : "Pending"}
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden bg-muted">
            <div className="h-full bg-cosmic transition-all" style={{ width: `${completion}%` }} />
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-[11.5px]">
            <Req ok={!!p?.avatar_url} label={lang === "my" ? "ပရိုဖိုင်ပုံ" : "Profile photo"} />
            <Req ok={!!p?.display_name} label={lang === "my" ? "အမည်" : "Full name"} />
            <Req ok={!!p?.email} label="Email" />
            <Req ok={!!p?.phone_verified} label={lang === "my" ? "ဖုန်း OTP" : "Phone OTP"} />
            <Req ok={!!p?.telegram_id} label="Telegram ID" />
            <Req ok={!!p?.telegram_username} label="Telegram @" />
          </ul>
          {!isActivated && (
            <p className="mt-3 text-[11.5px] text-muted-foreground">
              {lang === "my"
                ? "100% ပြည့်စုံမှသာ ဝယ်ယူ၊ ဆုလာဘ်ရယူနိုင်ပါမည်။"
                : "Reach 100% to purchase, redeem coins and unlock rewards."}
            </p>
          )}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-3 gap-3">
          <QuickLink to="/wallet" icon={<ZantroCoin size="sm" />} label="Wallet" />
          <QuickLink to="/referrals" icon={<Users className="size-5" strokeWidth={2.2} style={{ color: "var(--cyan)" }} />} label={lang === "my" ? "ဖိတ်" : "Refer"} />
          <QuickLink to="/rewards" icon={<Gift className="size-5" strokeWidth={2.2} style={{ color: "var(--magenta)" }} />} label={lang === "my" ? "ဆုလာဘ်" : "Rewards"} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <QuickLink to="/profile/edit" icon={<Pencil className="size-5" strokeWidth={2.2} style={{ color: "var(--electric)" }} />} label={lang === "my" ? "ပြင်ဆင်" : "Edit profile"} />
          <QuickLink to="/settings" icon={<SettingsIcon className="size-5" strokeWidth={2.2} style={{ color: "var(--cyan)" }} />} label={lang === "my" ? "ဆက်တင်" : "Settings"} />
        </div>

        {/* Telegram link */}
        <div className="surface rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="size-10 rounded-xl flex items-center justify-center" style={{ background: "color-mix(in oklab, var(--electric) 18%, transparent)" }}>
              <Send className="size-5" strokeWidth={2.2} style={{ color: "var(--electric)" }} />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-bold text-foreground">Telegram</div>
              <div className="text-[11.5px] text-muted-foreground truncate">
                {p?.telegram_username
                  ? `@${p.telegram_username}`
                  : lang === "my"
                    ? "မချိတ်ဆက်ရသေးပါ"
                    : "Not linked yet"}
              </div>
            </div>
            {p?.telegram_id ? (
              <CheckCircle2 className="size-5 text-success" />
            ) : (
              <span className="text-[11px] text-muted-foreground">{lang === "my" ? "မကြာမီ" : "Coming soon"}</span>
            )}
          </div>
        </div>

        {/* Phone */}
        <div className="surface rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="size-10 rounded-xl flex items-center justify-center" style={{ background: "color-mix(in oklab, var(--cyan) 18%, transparent)" }}>
              <Phone className="size-5" strokeWidth={2.2} style={{ color: "var(--cyan)" }} />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-bold text-foreground">{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone number"}</div>
              <div className="text-[11.5px] text-muted-foreground truncate">
                {p?.phone ?? (lang === "my" ? "မထည့်ရသေးပါ" : "Not added")}
              </div>
            </div>
            {p?.phone_verified ? (
              <CheckCircle2 className="size-5 text-success" />
            ) : (
              <span className="text-[11px] text-muted-foreground">{lang === "my" ? "မကြာမီ" : "Coming soon"}</span>
            )}
          </div>
        </div>

        {isStaff && (
          <Link to="/admin" className="glass-strong rounded-2xl p-4 flex items-center gap-3 active:scale-95 transition">
            <Shield className="size-5 text-gold" />
            <div className="flex-1">
              <div className="font-bold text-sm">Admin Dashboard</div>
              <div className="text-xs text-muted-foreground">Manage products, orders, users</div>
            </div>
          </Link>
        )}

        <div className="glass-strong rounded-2xl divide-y divide-border">
          <RowBtn icon={Globe} label={t.language} value={lang === "my" ? "မြန်မာ" : "English"} onClick={() => setLang(lang === "my" ? "en" : "my")} />
          <RowBtn
            icon={theme === "dark" ? Moon : Sun}
            label={t.theme}
            value={t[theme as "light" | "dark" | "system"]}
            onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")}
          />
        </div>

        {p?.referral_code && (
          <div className="glass-strong rounded-2xl p-4">
            <div className="text-xs text-muted-foreground">{t.referral}</div>
            <div className="font-black text-2xl text-gradient-cosmic mt-1 tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              {p.referral_code}
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  navigator.clipboard.writeText(p.referral_code!);
                  toast.success("Copied");
                }}
              >
                Copy
              </Button>
              <Link to="/referrals" className="text-xs font-bold text-foreground inline-flex items-center px-3 h-8 rounded-full surface hover:border-electric/50">
                Open leaderboard
              </Link>
            </div>
          </div>
        )}

        <Button
          onClick={async () => {
            await signOut();
            nav({ to: "/" });
          }}
          variant="outline"
          className="w-full rounded-2xl h-12"
        >
          <LogOut className="size-4 mr-2" /> {t.signOut}
        </Button>
      </div>
    </AppShell>
  );
}

function Req({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-1.5 ${ok ? "text-foreground" : "text-muted-foreground"}`}>
      {ok ? <CheckCircle2 className="size-3.5 text-success shrink-0" /> : <AlertCircle className="size-3.5 shrink-0" />}
      <span className="truncate">{label}</span>
    </li>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <Link to={to} className="surface rounded-2xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition">
      <span className="size-10 rounded-xl flex items-center justify-center">{icon}</span>
      <span className="text-[11px] font-semibold text-foreground">{label}</span>
    </Link>
  );
}

function Stat({ icon: Icon, label, value, link }: { icon: typeof Crown; label: string; value: number; link?: string }) {
  const Inner = (
    <>
      <Icon className="size-4 text-foreground" />
      <div className="font-black text-lg">{value.toLocaleString()}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </>
  );
  if (link) {
    return (
      <Link to={link} className="text-center flex flex-col items-center gap-0.5">
        {Inner}
      </Link>
    );
  }
  return <div className="text-center flex flex-col items-center gap-0.5">{Inner}</div>;
}

function RowBtn({ icon: Icon, label, value, onClick }: { icon: typeof Crown; label: string; value: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 p-4 active:bg-muted transition">
      <Icon className="size-4 text-muted-foreground" />
      <span className="flex-1 text-left text-sm font-semibold">{label}</span>
      <span className="text-xs text-muted-foreground">{value}</span>
    </button>
  );
}
