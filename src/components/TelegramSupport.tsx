import { MessageCircle } from "lucide-react";

// Telegram Admin ID: 8160788482
const TELEGRAM_ADMIN_URL = "https://t.me/+8160788482";
// Public direct link works if the admin has a username configured later; for now
// fallback to the tg:// protocol that opens a chat by user id when available.

export function TelegramSupport() {
  return (
    <a
      href={TELEGRAM_ADMIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Telegram support"
      className="fixed z-50 bottom-24 right-4 size-14 rounded-full shadow-glow flex items-center justify-center active:scale-95 transition"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.72 0.24 245), oklch(0.62 0.22 235))",
        boxShadow:
          "0 0 0 1px oklch(0.86 0.18 200 / 40%), 0 12px 32px -8px oklch(0.72 0.24 245 / 60%)",
      }}
    >
      <MessageCircle className="size-6 text-white" strokeWidth={2.2} fill="rgba(255,255,255,0.15)" />
      <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-success ring-2 ring-background" />
    </a>
  );
}
