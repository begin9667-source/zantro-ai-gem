import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, Search, Moon, Sun, Globe } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";
import { ZantroLogo } from "@/components/ZantroLogo";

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
  const { resolved, setTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/60">
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 min-w-0 text-foreground">
          <ZantroLogo size="md" />
          <span
            className="font-extrabold text-[19px] tracking-[-0.02em] text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {title ?? "Zantro"}
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setLang(lang === "my" ? "en" : "my")}
            className="size-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition"
            aria-label="Toggle language"
          >
            <Globe className="size-[18px]" strokeWidth={1.75} />
          </button>
          <button
            onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
            className="size-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition"
            aria-label="Toggle theme"
          >
            {resolved === "dark" ? <Sun className="size-[18px]" strokeWidth={1.75} /> : <Moon className="size-[18px]" strokeWidth={1.75} />}
          </button>
          <Link
            to="/notifications"
            className="size-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition relative"
            aria-label="Notifications"
          >
            <Bell className="size-[18px]" strokeWidth={1.75} />
            {user && (
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />
            )}
          </Link>
        </div>
      </div>
      {showSearch && (
        <div className="px-5 pb-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/explore", search: { q } as never });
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
