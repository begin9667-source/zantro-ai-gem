// Telegram Mini App helpers. Safely no-ops in a regular browser.
export interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
}

interface TgWebApp {
  ready: () => void;
  expand: () => void;
  initDataUnsafe?: { user?: TgUser; start_param?: string };
  colorScheme?: "light" | "dark";
  themeParams?: Record<string, string>;
  HapticFeedback?: { impactOccurred: (s: string) => void; notificationOccurred: (s: string) => void };
  BackButton?: { show: () => void; hide: () => void; onClick: (cb: () => void) => void };
  MainButton?: unknown;
  openTelegramLink?: (url: string) => void;
  shareURL?: (url: string, text?: string) => void;
}

export function getTg(): TgWebApp | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { Telegram?: { WebApp?: TgWebApp } };
  return w.Telegram?.WebApp ?? null;
}

export function initTelegram() {
  const tg = getTg();
  if (!tg) return null;
  try {
    tg.ready();
    tg.expand();
  } catch {
    /* ignore */
  }
  return tg;
}

export function hapticLight() {
  getTg()?.HapticFeedback?.impactOccurred("light");
}
export function hapticSuccess() {
  getTg()?.HapticFeedback?.notificationOccurred("success");
}
