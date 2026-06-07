import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Home, Compass, Heart, ShoppingBag, User } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { TelegramSupport } from "@/components/TelegramSupport";

// Public routes anyone can browse without signing in. Auth-gated routes
// (favorites, orders, profile, wallet, checkout, etc.) handle their own
// redirects internally.
const PUBLIC_PREFIXES = ["/", "/explore", "/c/", "/p/", "/auth", "/privacy", "/terms", "/about", "/contact", "/support"];

function isPublicPath(path: string) {
  if (path === "/") return true;
  return PUBLIC_PREFIXES.some((p) => p !== "/" && (path === p || path.startsWith(p + "/") || path.startsWith(p)));
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublicPath(loc.pathname)) {
      nav({ to: "/auth", search: { redirect: loc.pathname } as never, replace: true });
    }
  }, [user, loading, loc.pathname, nav]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="size-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-24 safe-top">{children}</main>
      <TelegramSupport />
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
      icon: Compass,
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
    <nav className="fixed bottom-0 inset-x-0 z-40 safe-bottom bg-background/90 backdrop-blur-xl border-t border-border">
      <div className="mx-auto max-w-md grid grid-cols-5 px-2 pt-2">
        {items.map((it) => {
          const active = it.match(path);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition"
            >
              <Icon
                className={`size-[22px] transition-colors ${active ? "text-foreground" : "text-muted-foreground"}`}
                strokeWidth={active ? 2.2 : 1.75}
              />
              <span
                className={`text-[10px] leading-none tracking-tight transition-colors ${
                  active ? "text-foreground font-semibold" : "text-muted-foreground font-medium"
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
