
# Zantro Visual Rebrand & Homepage Redesign

Pure presentation work. No route logic, data, schema, or server functions are touched.

## 1. Brand identity

- New `ZantroLogo` component in `src/components/ZantroLogo.tsx`: an SVG mark — emerald rounded-square with a stylized "Z" cut by a gold diagonal accent (suggests motion + premium). Scales via prop (`sm | md | lg`), uses `currentColor` + `--gold` so it adapts to theme.
- Wordmark: "ZANTRO" set in a tight, high-tracking display weight (use `font-display`, `tracking-[0.18em]`, black weight). No more 10px subtitle squeezed beside it.

## 2. Header (`src/components/Header.tsx`)

- Replace the current 40px tile + tiny text with: logo mark (40px) + large `ZANTRO` wordmark (text-2xl, black, tracking-widest). Tagline moves to a single muted line *below* on home only, or is dropped entirely on subpages.
- Action buttons (lang / theme / notifications) kept, restyled as 40px glass pills with consistent stroke-1.75 Lucide icons; notification dot becomes a small emerald ring.
- Adds a thin bottom hairline separator for trust/structure.

## 3. Hero section (`src/routes/index.tsx`)

- Replace emoji + "PREMIUM" chip with a Lucide `ShieldCheck` + "Trusted Digital Marketplace" eyebrow.
- Headline: **"Myanmar's Digital Marketplace"** (text-3xl, font-black, tight leading, gradient on "Digital Marketplace").
- Subtitle: "Buy and sell prompts, templates, software, courses and digital products — paid securely with KBZPay, Wave, AYA and UAB." (text-sm, muted, max-w prose).
- Two CTAs: primary "Explore Marketplace" (emerald) with `Compass` icon; secondary "Start Selling" (glass outline) with `Store` icon — links to existing `/explore` and `/profile` routes (no new logic).
- Trust strip below hero: 3 inline items with Lucide icons (`ShieldCheck` Secure Payments · `Sparkles` AI-Verified · `Download` Instant Delivery). Replaces the floating announcement emoji.
- Announcement banner keeps existing data but swaps the 📣 emoji for a Lucide `Megaphone` in a small gold-tinted circle.

## 4. Remove every emoji in the UI

Audit + replace with Lucide icons in:
- `src/routes/index.tsx` (📣, ✨, hero sparkle chip)
- Category rendering: `category.icon` field currently renders the emoji string. Add a `CategoryIcon` map (`src/components/CategoryIcon.tsx`) that maps category slugs → Lucide icons (`Sparkles` prompts, `LayoutTemplate` templates, `GraduationCap` courses, `Package` software, `Image` assets, `Boxes` fallback). Falls back to `Boxes` for unknown slugs. The DB `icon` column is left untouched — purely a render-time mapping.
- Any other route surface a quick `rg "[\u{1F300}-\u{1FAFF}]"` finds (e.g. order/admin pages) gets the same Lucide swap. Scope: cosmetic only.

## 5. Category cards

- Switch from 3-col emoji tiles to a tighter 2-col-on-narrow / 3-col-on-wider grid of `glass-strong` cards.
- Each card: 44px rounded icon chip (emerald-tinted bg, gold accent ring on hover/active), category name in semibold 13px with proper line-height, and a tiny muted item-count line (uses existing data if present, otherwise omitted — no new query).
- Active press: subtle scale + ring, not the current bouncy `active:scale-95` alone.

## 6. Bottom navigation (`src/components/AppShell.tsx`)

- Reshape: floating pill with stronger blur, thinner top border, and a clear active indicator (small emerald dot above the icon + filled icon variant via `strokeWidth`).
- Tighten label sizing to 10.5px with `tracking-tight`, ensure single-line labels.
- Active item: emerald icon + emerald label, no full background fill (less heavy, more App Store-like). Inactive: muted-foreground.
- Add `aria-current="page"` for accessibility.

## 7. Typography & spacing

- In `src/styles.css`: introduce `--font-display` pair — keep Padauk/Noto Sans Myanmar for Burmese coverage but layer "Sora" (or already-present system fallback) for Latin display, so MM and EN both look intentional. Body stays Inter-stack.
- Define spacing/text rhythm helpers:
  - Section padding standardized (`px-5 pt-8 pb-4`) — replaces mix of `px-4`, `pt-6`.
  - `SectionTitle` accent text gets consistent `text-[11px] tracking-[0.2em] uppercase text-gold/90 font-bold`.
  - Headings use `tracking-tight`, body uses default tracking.
- Dark theme is set as the default for first paint (premium feel): `ThemeProvider` initial `resolved` defaults to `"dark"` when no saved theme and Telegram color scheme unknown. Light theme remains available via toggle. No new theme logic.

## 8. Files touched

```
src/components/ZantroLogo.tsx        (new)
src/components/CategoryIcon.tsx       (new)
src/components/Header.tsx             (rewrite — visual only)
src/components/AppShell.tsx           (bottom nav restyle)
src/components/SectionTitle.tsx       (typography tweak)
src/routes/index.tsx                  (hero + categories + emoji removal)
src/styles.css                        (font stack, spacing tokens, dark default)
```

Plus surgical emoji→Lucide swaps in any route file where `rg` finds emoji glyphs. No DB migrations. No route additions. No changes to auth, checkout, payments, AI verification, or admin logic.

## 9. Verification

- Visual check at 428×673 (current preview), 390×844, and 360×800.
- `rg "[\u{1F300}-\u{1FAFF}]" src` returns zero matches after the pass.
- Bottom nav, header, hero, categories all render with Lucide icons only.
- Light/dark both still look correct; Telegram color-scheme sync still works.
