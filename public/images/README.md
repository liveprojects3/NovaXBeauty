# Image assets

All images on the site live in this folder (`brand/`, `ingredients/`, `products/`). They were generated in Google Flow, then cropped and exported to `.webp` at the sizes below. The un-cropped originals have been deleted; only these `.webp` files remain.

## Replace an image

Drop a new `.webp` with the **same file name** into the same folder, or let the helper do the resizing and naming:

```bash
node scripts/prepare-images.mjs <folder-with-your-images> --trim 7
```

Name each file after the image it replaces (for example `cloudburst-serum-main.png`). `--trim N` removes N percent from every edge first, which also cuts off a corner watermark. Components display every image with a cover crop, so a different aspect ratio never breaks a layout, but follow the notes in [`IMAGE-PROMPTS.md`](../../IMAGE-PROMPTS.md) so nothing important is cropped. If `npm run dev` keeps showing the old picture, delete `.next/dev/cache/images` and restart.

## Shapes that matter

- **Product images** (`-main`, `-detail`, `-lifestyle`, `-texture`): 4:5 portrait. They fill the product cards and the gallery.
- **`home-hero-desktop`**: wide, full-bleed. Keep the left ~45% calm; the headline sits there in dark ink.
- **`home-hero-mobile`**: portrait, shown above the headline on phones and faded into the page colour at the bottom.
- **`about-editorial`, `routine-morning`, `routine-evening`**: square. The routine pair must show the whole product group, since the panel shows it uncropped.
- **`routine-daily-essentials`**: a wide banner (about 2.2:1) used on the Shop and Our Philosophy pages. Keep products in one row.
- **`newsletter-banner`**: square, shown cropped to the right of the newsletter band.

## Current files

| File | Size (px) | Weight |
| --- | --- | --- |
| `brand/about-editorial.webp` | 1536 x 1536 | 141 KB |
| `brand/brand-texture-editorial.webp` | 1600 x 2000 | 119 KB |
| `brand/daily-ritual.webp` | 2400 x 1400 | 154 KB |
| `brand/home-hero-desktop.webp` | 2400 x 1400 | 147 KB |
| `brand/home-hero-mobile.webp` | 1200 x 1315 | 93 KB |
| `brand/newsletter-banner.webp` | 1600 x 1600 | 99 KB |
| `ingredients/ingredient-barrier.webp` | 1200 x 1500 | 55 KB |
| `ingredients/ingredient-hydration.webp` | 1200 x 1500 | 66 KB |
| `ingredients/ingredient-renewal.webp` | 1200 x 1500 | 67 KB |
| `products/barrier-repair-moisturizer-detail.webp` | 1600 x 2000 | 210 KB |
| `products/barrier-repair-moisturizer-lifestyle.webp` | 1600 x 2000 | 87 KB |
| `products/barrier-repair-moisturizer-main.webp` | 1600 x 2000 | 108 KB |
| `products/barrier-repair-moisturizer-texture.webp` | 1600 x 2000 | 59 KB |
| `products/clarity-renewal-serum-detail.webp` | 1600 x 2000 | 127 KB |
| `products/clarity-renewal-serum-lifestyle.webp` | 1600 x 2000 | 129 KB |
| `products/clarity-renewal-serum-main.webp` | 1600 x 2000 | 48 KB |
| `products/clarity-renewal-serum-texture.webp` | 1600 x 2000 | 51 KB |
| `products/cloudburst-serum-detail.webp` | 1600 x 2000 | 150 KB |
| `products/cloudburst-serum-lifestyle.webp` | 1600 x 2000 | 78 KB |
| `products/cloudburst-serum-main.webp` | 1600 x 2000 | 40 KB |
| `products/cloudburst-serum-texture.webp` | 1600 x 2000 | 96 KB |
| `products/daily-veil-spf-detail.webp` | 1600 x 2000 | 86 KB |
| `products/daily-veil-spf-lifestyle.webp` | 1600 x 2000 | 60 KB |
| `products/daily-veil-spf-main.webp` | 1600 x 2000 | 47 KB |
| `products/daily-veil-spf-texture.webp` | 1600 x 2000 | 33 KB |
| `products/overnight-recovery-mask-detail.webp` | 1600 x 2000 | 159 KB |
| `products/overnight-recovery-mask-lifestyle.webp` | 1600 x 2000 | 69 KB |
| `products/overnight-recovery-mask-main.webp` | 1600 x 2000 | 74 KB |
| `products/overnight-recovery-mask-texture.webp` | 1600 x 2000 | 73 KB |
| `products/pure-balance-cleanser-detail.webp` | 1600 x 2000 | 107 KB |
| `products/pure-balance-cleanser-lifestyle.webp` | 1600 x 2000 | 59 KB |
| `products/pure-balance-cleanser-main.webp` | 1600 x 2000 | 34 KB |
| `products/pure-balance-cleanser-texture.webp` | 1600 x 2000 | 79 KB |
| `products/routine-daily-essentials.webp` | 2400 x 1105 | 66 KB |
| `products/routine-evening.webp` | 1536 x 1536 | 120 KB |
| `products/routine-morning.webp` | 1536 x 1536 | 111 KB |
