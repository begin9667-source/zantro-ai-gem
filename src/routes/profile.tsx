import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";
import { LogOut, Globe, Moon, Sun, Crown, Award, ShoppingBag, Heart, Shield } from "lucide-react";
import { toast } from "sonner";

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
  const role = useQuery({
    queryKey: ["role", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("user_roles").select("role").eq("user_id", user!.id)).data ?? [],
  });
  const isStaff = (role.data ?? []).some((r) => ["super_admin","admin","moderator"].includes(r.role));

  if (!user) return <AppShell><Header title={t.profile} /><div className="p-8 text-center"><Link to="/auth" search={{ redirect: "/profile" }} className="text-primary font-bold">{t.signIn}</Link></div></AppShell>;

  const p = profile.data;
  return (
    <AppShell>
      <Header title={t.profile} />
      <div className="px-4 space-y-4">
        <div className="glass-strong rounded-3xl p-5 text-center">
          <div className="size-20 rounded-full bg-gradient-to-br from-primary to-primary-glow mx-auto flex items-center justify-center text-primary-foreground font-black text-3xl shadow-glow">
            {p?.avatar_url ? <img src={p.avatar_url} className="size-full rounded-full object-cover" alt="" /> : (p?.display_name?.[0] ?? user.email?.[0] ?? "Z").toUpperCase()}
          </div>
          <div className="font-black text-lg mt-3">{p?.display_name ?? user.email}</div>
          <div className="text-xs text-muted-foreground">{user.email}</div>
          {p?.is_vip && <div className="inline-flex items-center gap-1 text-[10px] font-bold bg-gold/20 text-gold-foreground px-2 py-1 rounded-full mt-2"><Crown className="size-3" /> VIP</div>}
          <div className="flex justify-around mt-4 pt-4 border-t border-border">
            <Stat icon={Award} label={t.points} value={p?.loyalty_points ?? 0} />
            <Stat icon={ShoppingBag} label={t.orders} value={0} link="/orders" />
            <Stat icon={Heart} label={t.favorites} value={0} link="/favorites" />
          </div>
        </div>

        {isStaff && (
          <Link to="/admin" className="glass-strong rounded-2xl p-4 flex items-center gap-3 active:scale-95 transition">
            <Shield className="size-5 text-gold" />
            <div className="flex-1"><div className="font-bold text-sm">Admin Dashboard</div><div className="text-xs text-muted-foreground">Manage products, orders, users</div></div>
          </Link>
        )}

        <div className="glass-strong rounded-2xl divide-y divide-border">
          <RowBtn icon={Globe} label={t.language} value={lang === "my" ? "မြန်မာ" : "English"} onClick={() => setLang(lang === "my" ? "en" : "my")} />
          <RowBtn icon={theme === "dark" ? Moon : Sun} label={t.theme} value={t[theme as "light" | "dark" | "system"]} onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")} />
        </div>

        {p?.referral_code && (
          <div className="glass-strong rounded-2xl p-4">
            <div className="text-xs text-muted-foreground">{t.referral}</div>
            <div className="font-black text-2xl text-primary mt-1">{p.referral_code}</div>
            <Button size="sm" variant="outline" className="mt-2 rounded-full" onClick={() => { navigator.clipboard.writeText(p.referral_code!); toast.success("Copied"); }}>Copy</Button>
          </div>
        )}

        <Button onClick={async () => { await signOut(); nav({ to: "/" }); }} variant="outline" className="w-full rounded-2xl h-12">
          <LogOut className="size-4 mr-2" /> {t.signOut}
        </Button>
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value, link }: { icon: typeof Crown; label: string; value: number; link?: string }) {
  const C: React.ElementType = link ? Link : "div";
  const props = link ? { to: link } : {};
  return (
    <C {...props} className="text-center flex flex-col items-center gap-0.5">
      <Icon className="size-4 text-primary" />
      <div className="font-black text-lg">{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </C>
  );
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
