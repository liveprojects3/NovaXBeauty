# NovaXBeauty

Premium skincare storefront for **novaxbeauty.store** (United States, USD). Built with
Next.js 16 (App Router, Cache Components), React 19, TypeScript and Tailwind CSS 4.
The storefront is a front-end only demo: all products live in local data files and the cart is
saved in the browser, with no database or accounts. The one server-side feature is the
**payment page for the WooCommerce shop's orders** (`/pay`, `/return`, `/api/payments/*`, `/api/webhooks/stripe`),
described below. The site is set to `noindex, nofollow` for now.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

## Payment page for the WooCommerce shop

The client's WooCommerce (WordPress) shop takes its card payments here, on this site's Stripe account. The shop
runs the **Hosted Card Payments** plugin (`wordpress-plugin/hosted-card-payments`, built with `npm run plugin:zip`
into `dist/hosted-card-payments-1.0.0.zip`; install it under Plugins > Add New > Upload Plugin).

```
WooCommerce checkout ──(1) create ──▶ this site  /api/payments/create   (Bearer shared secret)
        │                                   │ opens ONE PaymentIntent on the Stripe account
        └──(2) redirect customer ───────────▶ /pay?pi=pi_...            (names the shop as the seller, Stripe fields)
                                            │
Stripe ─(3) webhook ─▶ /api/webhooks/stripe ┴─(4) ping ─▶ shop /wp-json/hosted-card/v1/webhook
                                                             │ names only an order, never the verdict
WooCommerce ──(5) status ─▶ /api/payments/status  ◀──────────┘ re-checks with Stripe, THEN marks the order paid
```

The shop asks this site to open a payment for one order (`POST /api/payments/create`, with the WooCommerce order id
as `orderId`) and sends the customer to `/pay?pi=…`, which names the shop as the seller and shows the order and
total before the card field. The customer's return, the ping and the order confirmation page all end in the same
place: the shop asks `POST /api/payments/status`, which reads Stripe, and only then does anything to the order.
`POST /api/payments/cancel` retires a stale payment before a replacement is opened (it refuses to touch one that is
paid), and `POST /api/payments/ping` lets the plugin's settings screen check the secret and the Stripe mode.

Every Stripe payment records the seller's name (`metadata.seller`), so the Stripe account always shows which shop a
charge belongs to. Keep it that way: this arrangement relies on Stripe's written
approval, which should name this shop and what it sells.

The ping goes out from Stripe's webhook (`payment_intent.succeeded`, `payment_intent.payment_failed`,
`charge.refunded`) and from this site's own `/return` page. If the shop was unreachable the webhook answers Stripe
with an error and Stripe delivers again. Refunds are made in the Stripe Dashboard; a full refund marks the
WooCommerce order refunded, a partial one leaves a note.

**One shared secret** (`GATEWAY_API_SECRET`, 32+ characters) connects the sites in both directions, so guard it like
a payment key. The same value goes in the plugin's settings (WooCommerce > Settings > Payments > Hosted Card
Payments), together with this site's address. Customers are only ever sent back to the addresses in `STORE_URL` /
`STORE_ALT_URLS`. Variables are in `.env.example`.

Test locally with Stripe **test** keys: fill `.env.local`, run `npm run dev -- -p 3100` and
`stripe listen --forward-to localhost:3100/api/webhooks/stripe` (put its `whsec_…` in `STRIPE_WEBHOOK_SECRET`).
Test card `4242 4242 4242 4242`, any future date and CVC. `npm run test:gateway` runs the route checks against a
fake Stripe (setup is at the top of `scripts/gateway-test/run.mjs`); the plugin's tests are in
`wordpress-plugin/tests` (`npm install && npm test`).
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
