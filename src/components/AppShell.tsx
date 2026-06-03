import { Link, useLocation } from "@tanstack/react-router";
import { Home, Search, Heart, ShoppingBag, User } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background relative">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-32 size-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute top-60 -right-24 size-80 rounded-full bg-gold/10 blur-3xl" />
      </div>
      <main className="pb-28 safe-top">{children}</main>
      <BottomNav />
    </div>
  );
}

function BottomNav() {
  const { t } = useI18n();
  const loc = useLocation();
  const path = loc.pathname;
  const items = [
    { to: "/", icon: Home, label: t.home, match: (p: string) => p === "/" },
    {
      to: "/explore",
      icon: Search,
      label: t.explore,
      match: (p: string) => p.startsWith("/explore") || p.startsWith("/c/") || p.startsWith("/p/"),
    },
    { to: "/favorites", icon: Heart, label: t.favorites, match: (p: string) => p.startsWith("/favorites") },
    {
      to: "/orders",
      icon: ShoppingBag,
      label: t.orders,
      match: (p: string) => p.startsWith("/orders") || p.startsWith("/order"),
    },
    { to: "/profile", icon: User, label: t.profile, match: (p: string) => p.startsWith("/profile") },
  ];
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 safe-bottom px-3">
      <div className="glass-strong shadow-soft rounded-[28px] mx-auto max-w-md grid grid-cols-5 gap-0.5 p-2 border border-border/60">
        {items.map((it) => {
          const active = it.match(path);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 px-1 transition-all"
            >
              <span
                className={`absolute top-0.5 size-1 rounded-full transition-all ${
                  active ? "bg-primary opacity-100" : "opacity-0"
                }`}
              />
              <Icon
                className={`size-[22px] transition-colors ${active ? "text-primary" : "text-muted-foreground"}`}
                strokeWidth={active ? 2.4 : 1.9}
                fill={active && (Icon === Heart || Icon === ShoppingBag) ? "currentColor" : "none"}
              />
              <span
                className={`text-[10.5px] tracking-tight leading-none truncate w-full text-center transition-colors ${
                  active ? "text-primary font-semibold" : "text-muted-foreground font-medium"
                }`}
              >
                {it.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
