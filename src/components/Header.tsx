import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, Search, Globe } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { ZantroLogo, ZantroWordmark } from "@/components/ZantroLogo";
import { ZantroCoin } from "@/components/ZantroCoin";

export function Header({
  title,
  subtitle: _subtitle,
  compact: _compact = false,
  showSearch = true,
}: {
  title?: string;
  subtitle?: string;
  compact?: boolean;
  showSearch?: boolean;
}) {
  const { lang, setLang } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const unread = useQuery({
    queryKey: ["notif-unread", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false);
      return count ?? 0;
    },
    refetchInterval: 60_000,
  });
  const unreadCount = unread.data ?? 0;

  const wallet = useQuery({
    queryKey: ["wallet-balance", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("coin_wallets")
        .select("balance")
        .eq("user_id", user!.id)
        .maybeSingle();
      return data?.balance ?? 0;
    },
    refetchInterval: 30_000,
  });

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/60">
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <ZantroLogo size="sm" glow />
          {title ? (
            <span
              className="font-extrabold text-[18px] tracking-[-0.02em] text-foreground truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title}
            </span>
          ) : (
            <ZantroWordmark size="lg" />
          )}
        </Link>
        <div className="flex items-center gap-1">
          {user && (
            <Link
              to="/wallet"
              className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 transition"
              aria-label="ZANTRO Coin wallet"
            >
              <ZantroCoin size="xs" />
              <span className="text-[12px] font-bold text-foreground tabular-nums">
                {(wallet.data ?? 0).toLocaleString()}
              </span>
            </Link>
          )}
          <button
            onClick={() => setLang(lang === "my" ? "en" : "my")}
            className="size-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition"
            aria-label="Toggle language"
          >
            <Globe className="size-[18px]" strokeWidth={1.75} />
          </button>
          <Link
            to="/notifications"
            className="size-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition relative"
            aria-label="Notifications"
          >
            <Bell className="size-[18px]" strokeWidth={1.75} />
            {user && unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-magenta text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-background">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>
      {showSearch && (
        <div className="px-5 pb-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const v = q.trim();
              // Jump-to-id if matches XX-NNNN pattern (TT-0001, FB-12, etc.)
              const m = v.toUpperCase().match(/^([A-Z]{2})-?(\d+)$/);
              if (m) {
                const norm = `${m[1]}-${m[2].padStart(4, "0")}`;
                const { data } = await supabase.from("products").select("slug").eq("public_id", norm).maybeSingle();
                if (data?.slug) {
                  navigate({ to: "/p/$slug", params: { slug: data.slug } });
                  return;
                }
              }
              navigate({ to: "/explore", search: { q: v } as never });
            }}
            className="relative"
          >
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" strokeWidth={2} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={lang === "my" ? "ဒစ်ဂျစ်တယ်ထုတ်ကုန်များကို ရှာဖွေပါ" : "Search digital products"}
              className="w-full h-11 pl-10 pr-4 rounded-full bg-muted/70 text-sm placeholder:text-muted-foreground border border-transparent focus:border-foreground/15 focus:bg-card focus:outline-none transition"
            />
          </form>
        </div>
      )}
    </header>
  );
}
