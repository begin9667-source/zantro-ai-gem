import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — ZANTRO" },
      { name: "description", content: "Need help? Reach the ZANTRO support team on Telegram." },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const faqs = [
    {
      q: "How long does order verification take?",
      a: "Most orders are verified by our AI within a few seconds. Manual review can take up to a few hours.",
    },
    {
      q: "When do I receive my digital product?",
      a: "Immediately after your payment is verified. You will see it in Orders → Downloads.",
    },
    {
      q: "I sent the payment but my order is still pending. What now?",
      a: "Open Telegram support and send us your order ID and payment screenshot.",
    },
    {
      q: "Can I get a refund?",
      a: "Digital products are non-refundable once delivered, but contact us for any issues — we want you happy.",
    },
  ];
  return (
    <InfoPage title="Support" subtitle="We're here to help, 7 days a week.">
      <a
        href="https://t.me/ZantroDigitalMarket"
        target="_blank"
        rel="noreferrer"
        className="not-prose flex items-center gap-3 glass-strong rounded-2xl p-4 hover:border-electric/40 transition"
      >
        <div className="size-11 rounded-xl bg-cosmic flex items-center justify-center shadow-glow">
          <MessageCircle className="size-5 text-white" strokeWidth={2.2} />
        </div>
        <div className="flex-1">
          <div className="text-[14px] font-bold">Chat with us on Telegram</div>
          <div className="text-[12px] text-muted-foreground">@ZantroDigitalMarket</div>
        </div>
      </a>
      <h2>Frequently asked questions</h2>
      <div className="not-prose space-y-2">
        {faqs.map((f) => (
          <details key={f.q} className="surface rounded-2xl p-4 group">
            <summary className="cursor-pointer text-[13.5px] font-semibold list-none flex items-center justify-between">
              <span>{f.q}</span>
              <span className="text-electric group-open:rotate-45 transition text-xl leading-none">+</span>
            </summary>
            <p className="mt-2 text-[12.5px] text-muted-foreground leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </InfoPage>
  );
}