import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — ZANTRO" },
      { name: "description", content: "Terms governing your use of the ZANTRO digital marketplace." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <InfoPage title="Terms of Service" subtitle="Last updated: June 2026">
      <p>By creating an account or using ZANTRO, you agree to these Terms. If you do not agree, do not use the platform.</p>
      <h2>1. Eligibility</h2>
      <p>You must be at least 16 years old, or have parental consent, to use ZANTRO.</p>
      <h2>2. Accounts</h2>
      <ul>
        <li>One person, one account. Keep your credentials secure.</li>
        <li>You are responsible for all activity under your account.</li>
      </ul>
      <h2>3. Purchases & digital products</h2>
      <ul>
        <li>All sales are final once delivery has been confirmed unless required by law.</li>
        <li>Digital products are licensed for personal use only — no redistribution, resale, or sharing.</li>
      </ul>
      <h2>4. Prohibited conduct</h2>
      <ul>
        <li>Fraudulent payments, chargebacks abuse, fake screenshots.</li>
        <li>Reverse engineering, scraping, or abusing the API.</li>
        <li>Reselling licensed digital products.</li>
      </ul>
      <h2>5. Termination</h2>
      <p>We may suspend or close accounts that violate these Terms.</p>
      <h2>6. Liability</h2>
      <p>ZANTRO is provided "as is". To the maximum extent permitted by law, we disclaim all implied warranties.</p>
      <h2>7. Changes</h2>
      <p>We may update these Terms. Continued use means you accept the updated version.</p>
    </InfoPage>
  );
}