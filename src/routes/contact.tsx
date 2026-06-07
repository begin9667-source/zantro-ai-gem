import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";
import { MessageCircle, Mail, Globe } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact ZANTRO" },
      { name: "description", content: "Get in touch with the ZANTRO team." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const items = [
    {
      icon: MessageCircle,
      label: "Telegram",
      value: "@ZantroDigitalMarket",
      href: "https://t.me/ZantroDigitalMarket",
    },
    { icon: Mail, label: "Email", value: "support@zantro.app", href: "mailto:support@zantro.app" },
    { icon: Globe, label: "Website", value: "zantro.app", href: "https://zantro.app" },
  ];
  return (
    <InfoPage title="Contact" subtitle="We typically reply within a few hours.">
      <div className="grid gap-3 not-prose">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <a
              key={it.label}
              href={it.href}
              target="_blank"
              rel="noreferrer"
              className="glass-strong rounded-2xl p-4 flex items-center gap-3 hover:border-electric/40 transition"
            >
              <div className="size-11 rounded-xl bg-cosmic flex items-center justify-center shadow-glow">
                <Icon className="size-5 text-white" strokeWidth={2.2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-bold">{it.label}</div>
                <div className="text-[14px] font-semibold truncate">{it.value}</div>
              </div>
            </a>
          );
        })}
      </div>
    </InfoPage>
  );
}