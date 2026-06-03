import { Link, useLocation } from "@tanstack/react-router";
import { Home, Search, Heart, ShoppingBag, User } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background relative">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 size-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute top-40 -right-20 size-72 rounded-full bg-gold/20 blur-3xl" />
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
    { to: "/explore", icon: Search, label: t.explore, match: (p: string) => p.startsWith("/explore") || p.startsWith("/c/") || p.startsWith("/p/") },
    { to: "/favorites", icon: Heart, label: t.favorites, match: (p: string) => p.startsWith("/favorites") },
    { to: "/orders", icon: ShoppingBag, label: t.orders, match: (p: string) => p.startsWith("/orders") || p.startsWith("/order") },
    { to: "/profile", icon: User, label: t.profile, match: (p: string) => p.startsWith("/profile") },
  ];
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 safe-bottom px-3">
      <div className="glass-strong shadow-soft rounded-3xl mx-auto max-w-md grid grid-cols-5 gap-1 p-2">
        {items.map((it) => {
          const active = it.match(path);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 px-1 text-[10px] font-medium transition-all ${
                active ? "bg-primary text-primary-foreground shadow-glow scale-[1.02]" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
              <span className="truncate w-full text-center leading-tight">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
