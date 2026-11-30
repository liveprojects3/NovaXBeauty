# NovaXBeauty

Premium skincare storefront for **novaxbeauty.com** (United States, USD). Built with
Next.js 16 (App Router, Cache Components), React 19, TypeScript and Tailwind CSS 4.
The storefront is a front-end only demo: all products live in local data files and the cart is
saved in the browser, with no database or accounts. The one server-side feature is the
**payment page for PURE orders** (`/pay`, `/return`, `/api/payments/*`, `/api/webhooks/stripe`),
described below. The site is set to `noindex, nofollow` for now.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

## Payment page for PURE orders

Card payments for PURE (getpurelabs.com) orders are collected here with Stripe. PURE asks this site to open a
payment for one order (`POST /api/payments/create`, with PURE's invoice id as `orderId`) and sends the customer to
`/pay?pi=…`, which names PURE as the seller and shows the order and total before the card field.

**This site is responsible for confirming the payment to PURE.** It reads the real state from Stripe and sends PURE a
signed message with the facts (status, amount, currency, charge, refunds), from two places: Stripe's webhook, and its
own `/return` page (so PURE usually knows before the customer is back). PURE records a payment only from that signed
message, matched against its own order record. If PURE was unreachable, the webhook answers Stripe with an error and
Stripe delivers again; PURE can also ask `POST /api/payments/status` (customer return, admin reconcile).
Only the two `PURE_GATEWAY_*` secrets connect the sites, so guard `PURE_GATEWAY_WEBHOOK_SECRET` like a payment key:
it is what lets this site tell PURE an order is paid. Variables are in `.env.example`; the secrets must be identical in
PURE's environment. The Stripe payment carries only the order reference, order number and return position.

Test locally with Stripe **test** keys: fill `.env.local`, run `npm run dev -- -p 3100` and
`stripe listen --forward-to localhost:3100/api/webhooks/stripe` (put its `whsec_…` in `STRIPE_WEBHOOK_SECRET`).
Test card `4242 4242 4242 4242`, any future date and CVC. `npm run test:gateway` runs the route checks against a
fake Stripe (setup is at the top of `scripts/gateway-test/run.mjs`). Refunds are made in the Stripe Dashboard.
To make the site indexable later, undo the no-index settings in `src/app/layout.tsx`, `next.config.ts`,
`src/app/robots.ts`, `src/app/cart/page.tsx` and `src/app/not-found.tsx`, and restore the sitemap.

## Where things live

| What | Where |
| --- | --- |
| Products (all six) | `src/data/products.ts` |
| Ingredients (education + product links) | `src/data/ingredients.ts` |
| Morning / evening routines | `src/data/routines.ts` |
| Demo reviews (clearly labelled) | `src/data/reviews.ts` |
| Brand, shipping rules, nav, footer, social links | `src/config/site.ts` |
| Design tokens (palette, type, radii, motion) | `src/app/globals.css` |
| Cart state + localStorage | `src/lib/cart.ts`, `src/components/cart/` |

## Pages

`/`, `/shop` (filters, sorting, `?category=`, `?sort=`, `?q=`), `/products/[slug]`,
`/cart`, `/pages/our-philosophy`, `/pages/ingredients`, `/pages/shipping-returns`,
`/pages/contact`, `/pages/privacy-policy`, `/pages/terms`, plus `sitemap.xml` and
`robots.txt`. Search is a drawer in the header (press `/` or Ctrl/Cmd+K).

## Replacing the images

Paste-ready prompts for all 36 images (with sizes, aspect ratios, safe areas and logo instructions) are in [`IMAGE-PROMPTS.md`](IMAGE-PROMPTS.md). Turn your generated images into the exact site files (resize, .webp, optional edge trim to cut a corner watermark) with `node scripts/prepare-images.mjs <folder> --trim 7`. The logo lives at `public/images/brand/logo.png` (and `logo-light.png` for the dark footer) and renders through `src/components/ui/Logo.tsx`.

Every image is a file in `public/images/`. Drop your own `.webp` in with the **same
file name** and it appears everywhere; no code changes. The exact path, pixel size and
subject of every image are listed in [`public/images/README.md`](public/images/README.md).

## Design system

- **Palette:** `#5d737e` slate, `#64b6ac` teal, `#c0fdfb` aqua, `#daffef` mint, `#fcfffd` canvas. `ink` (`#22323a`) is one derived deep shade of the slate, used for text and dark panels so the lighter colours stay legible.
- **Type:** Plus Jakarta Sans only; bold (700 to 800) headings, calm sizes. No italics anywhere.
- **Layout:** inspired by rhodeskin.com. One calm canvas; the hero, header, announcement bar and every feature section are inset rounded panels with a narrow fluid gutter (`--gutter` in `globals.css`). The header floats over the homepage hero and turns solid on scroll; Shop opens a small product menu.
- **Corners:** 5px controls, 8px cards, 12px panels. Nothing rounder.
- **Logo:** `logo.png` on light surfaces, `logo-light.png` (lettering flipped light) on the dark footer, via `<Logo variant="light" />`.

## Things to replace before launch

Product data, formulations (the SPF ingredients are flagged illustrative), reviews
(demo only), shipping/returns policy, legal pages (placeholders), support email and
social links are all demo content.
