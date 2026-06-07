import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — ZANTRO" },
      { name: "description", content: "How ZANTRO collects, uses, and protects your data on our premium digital marketplace." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" subtitle="Last updated: June 2026">
      <p>
        ZANTRO ("we", "our", "us") respects your privacy. This policy explains what information we collect when you use our
        digital marketplace, how we use it, and the choices you have.
      </p>
      <h2>1. Information we collect</h2>
      <ul>
        <li>Account data: email, display name, and (optionally) profile photo, phone, Telegram handle.</li>
        <li>Order data: products purchased, payment receipts, transaction IDs.</li>
        <li>Device & usage: IP address, browser, app interactions, crash logs.</li>
      </ul>
      <h2>2. How we use it</h2>
      <ul>
        <li>Provide and operate the marketplace, fulfill orders, deliver downloads.</li>
        <li>Verify payments via automated systems and human review.</li>
        <li>Detect fraud, abuse, and policy violations.</li>
        <li>Send essential account and order notifications.</li>
      </ul>
      <h2>3. Sharing</h2>
      <p>We do not sell your personal data. We share data only with payment partners, hosting/infrastructure providers, and where required by law.</p>
      <h2>4. Data retention</h2>
      <p>Account and order records are kept while your account is active. You may request deletion at any time via Support.</p>
      <h2>5. Your rights</h2>
      <p>You may access, correct, or delete your personal data. Contact support to exercise these rights.</p>
      <h2>6. Contact</h2>
      <p>For privacy questions, contact us at <a href="https://t.me/ZantroDigitalMarket">@ZantroDigitalMarket</a> on Telegram.</p>
    </InfoPage>
  );
}