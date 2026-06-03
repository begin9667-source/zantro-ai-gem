import { Link } from "@tanstack/react-router";
import { Bell, Globe, Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";
import { ZantroLogo } from "@/components/ZantroLogo";

export function Header({ title, subtitle, compact = false }: { title?: string; subtitle?: string; compact?: boolean }) {
  const { lang, setLang } = useI18n();
  const { resolved, setTheme } = useTheme();
  const { user } = useAuth();
  return (
    <header className="px-5 pt-4 pb-3 flex items-center justify-between gap-3 border-b border-border/40">
      <Link to="/" className="flex items-center gap-2.5 min-w-0">
        <ZantroLogo size="md" />
        <div className="min-w-0 flex flex-col leading-none">
          <span
            className="font-black text-[22px] tracking-[0.18em] text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {title ?? "ZANTRO"}
          </span>
          {!compact && subtitle && (
            <span className="text-[10px] text-muted-foreground tracking-wide mt-0.5 truncate">
              {subtitle}
            </span>
          )}
        </div>
      </Link>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setLang(lang === "my" ? "en" : "my")}
          className="glass rounded-full size-10 flex items-center justify-center text-foreground/80 hover:text-foreground transition"
          aria-label="Toggle language"
        >
          <Globe className="size-[18px]" strokeWidth={1.75} />
        </button>
        <button
          onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
          className="glass rounded-full size-10 flex items-center justify-center text-foreground/80 hover:text-foreground transition"
          aria-label="Toggle theme"
        >
          {resolved === "dark" ? <Sun className="size-[18px]" strokeWidth={1.75} /> : <Moon className="size-[18px]" strokeWidth={1.75} />}
        </button>
        <Link
          to="/notifications"
          className="glass rounded-full size-10 flex items-center justify-center text-foreground/80 hover:text-foreground transition relative"
          aria-label="Notifications"
        >
          <Bell className="size-[18px]" strokeWidth={1.75} />
          {user && (
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background" />
          )}
        </Link>
      </div>
    </header>
  );
}
