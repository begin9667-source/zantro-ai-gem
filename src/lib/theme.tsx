import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark" | "system";
type Ctx = { theme: Theme; resolved: "light" | "dark"; setTheme: (t: Theme) => void };

const ThemeContext = createContext<Ctx | null>(null);

function applyTheme(t: "light" | "dark") {
  if (typeof document === "undefined") return;
  // Cosmic is the root default; light is an opt-in override.
  document.documentElement.classList.toggle("light", t === "light");
  document.documentElement.classList.toggle("dark", t === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("dark");


  useEffect(() => {
    const saved = localStorage.getItem("zantro:theme") as Theme | null;
    if (saved) setThemeState(saved);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const compute = () => {
      // Sync with Telegram theme if available
      const tg = (window as unknown as { Telegram?: { WebApp?: { colorScheme?: string } } }).Telegram?.WebApp;
      let next: "light" | "dark";
      if (theme === "system") {
        // Premium cosmic experience — always dark unless user explicitly chose light.
        next = "dark";
        if (tg?.colorScheme === "light") next = "light";
      } else next = theme;

      setResolved(next);
      applyTheme(next);
    };
    compute();
    mql.addEventListener("change", compute);
    return () => mql.removeEventListener("change", compute);
  }, [theme]);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("zantro:theme", t);
  };

  return <ThemeContext.Provider value={{ theme, resolved, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const c = useContext(ThemeContext);
  if (!c) throw new Error("useTheme outside provider");
  return c;
}
