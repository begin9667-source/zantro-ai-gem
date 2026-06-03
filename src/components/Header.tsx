import { Link } from "@tanstack/react-router";
import { Bell, Globe, Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";

export function Header({ title, subtitle }: { title?: string; subtitle?: string }) {
  const { t, lang, setLang } = useI18n();
  const { resolved, setTheme } = useTheme();
  const { user } = useAuth();
  return (
    <header className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
      <Link to="/" className="flex items-center gap-2 min-w-0">
        <div className="size-10 rounded-2xl bg-gradient-to-br from-primary to-primary-glow shadow-glow flex items-center justify-center text-primary-foreground font-black text-lg">Z</div>
        <div className="min-w-0">
          <div className="font-black text-base leading-tight truncate">{title ?? t.appName}</div>
          <div className="text-[10px] text-muted-foreground truncate">{subtitle ?? t.tagline}</div>
        </div>
      </Link>
      <div className="flex items-center gap-1">
        <button onClick={() => setLang(lang === "my" ? "en" : "my")} className="glass rounded-full size-9 flex items-center justify-center" aria-label="lang">
          <Globe className="size-4" />
        </button>
        <button onClick={() => setTheme(resolved === "dark" ? "light" : "dark")} className="glass rounded-full size-9 flex items-center justify-center" aria-label="theme">
          {resolved === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
        <Link to="/notifications" className="glass rounded-full size-9 flex items-center justify-center relative" aria-label="notifications">
          <Bell className="size-4" />
          {user && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />}
        </Link>
      </div>
    </header>
  );
}
