import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ZANTRO — Premium Digital Marketplace" },
      { name: "description", content: "ZANTRO is a premium futuristic digital marketplace ecosystem inspired by Apple, Stripe, Linear, and Steam." },
      { property: "og:title", content: "About ZANTRO" },
      { property: "og:description", content: "Premium futuristic digital marketplace ecosystem." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <InfoPage title="About ZANTRO" subtitle="A premium futuristic digital marketplace ecosystem.">
      <p>
        ZANTRO brings together the world&apos;s best digital products — AI tools, software, courses, templates, design assets,
        ebooks, and more — in one beautifully crafted marketplace built for the next generation of creators and entrepreneurs.
      </p>
      <h2>Our mission</h2>
      <p>
        To give Myanmar and global users frictionless access to premium digital products with the polish of Apple, the simplicity
        of Stripe, the precision of Linear, and the ecosystem depth of Steam.
      </p>
      <h2>What we stand for</h2>
      <ul>
        <li>Premium craft — every screen designed with care.</li>
        <li>Trust — verified sellers, secure payments, real reviews.</li>
        <li>Speed — instant delivery for digital goods.</li>
        <li>Community — built with and for creators.</li>
      </ul>
      <h2>Connect with us</h2>
      <p>
        Join our Telegram community: <a href="https://t.me/ZantroDigitalMarket">@ZantroDigitalMarket</a>
      </p>
    </InfoPage>
  );
}