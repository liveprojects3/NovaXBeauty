# Image prompts for NovaXBeauty

Paste-ready prompts for every image on the site: **36 images**, each with its exact file path, pixel size, aspect ratio, where it appears, safe areas for the layout, logo instructions and a negative prompt.

> **Version 2.** The first version produced flat, render-looking images with sticker-style labels. This version fixes that: the packaging is now designed like real premium skincare (graphics printed directly on the pack, restrained hierarchy), and every prompt is written as a **real photograph** (camera, lens, light, surfaces, imperfections) with an explicit ban on render/CGI looks.

## How to use this file

1. **Attach the logo to every generation that shows packaging.** Use `public/Teal Lotus Pure Skin Logo.png` (same file as `public/images/brand/logo.png`).
2. **Generate in this order**, so later images show the same products:
   1. The six **`-main`** product shots.
   2. Each product's `-detail`, `-lifestyle` and `-texture` (attach the logo and that product's `-main` shot).
   3. The hero, routine, range and brand images (attach the logo and the relevant `-main` shots).
   4. The ingredient and texture-only images (no logo).
3. **Set the aspect ratio** listed on each entry. If your tool can't do the exact ratio, use the closest one; the site fits any image with a cover crop, but follow the *safe area* notes.
4. **Tool settings that make it look real** (see below), then generate at the highest resolution and upscale if needed. The prompts are long on purpose (about 450 to 550 words). If your tool has a length limit (for example Midjourney), keep: the first sentence, the product description, the camera, light and backdrop sentences and the aspect ratio, and trim the rest.
5. **Prepare the files with the helper script** (it resizes to the exact size, converts to `.webp` and can trim a watermark corner, see the next section): save your generated images in one folder, named after the file they are for (`cloudburst-serum-main.png`, `home-hero-desktop.jpg`, …), then run `node scripts/prepare-images.mjs <your-folder> --trim 7`. The finished files land in `public/images/`. No code changes needed. If you run `npm run dev` and an image looks unchanged, delete `.next/dev/cache/images` and restart.

**Keep all important content at least 8% away from every edge** of every image (the prompts already ask for this). It makes the trim below safe.

## Getting rid of the Gemini star (sparkle) watermark

The star is a **visible** watermark that Google adds to some Gemini images. Whether it appears depends on the product and plan you generate with, and I can't verify which Flow plans remove it, so check Flow's download/export options and your Google AI plan, and also Google AI Studio or the Imagen API, which may offer clean downloads. Separately, Google embeds an **invisible** SynthID mark in the pixels; it can't be seen and doesn't affect the site.

**What works in this project:** the star sits in the **bottom-right corner**, close to the edge, and this site crops every image to fit anyway.

1. Generate normally (the prompts keep important content away from the edges).
2. Save the images in a folder using the file names from this guide.
3. Run `node scripts/prepare-images.mjs <your-folder> --trim 7`. It removes **7% from every edge** (so the framing stays centred), then resizes to the exact size and writes `.webp` into `public/images/`.
4. Open one result and look at the bottom-right corner. If any of the star is still visible, rerun with `--trim 9` (or 10). Don't go above about 10%.
5. The script warns if an image is too small after trimming. Generate or upscale at a larger size (2K or more) and rerun.

Note: if you use these as ads or on a marketplace, check that platform's rules on disclosing AI-generated imagery.

## Make it look like a real photograph (not AI)

- **Lower the stylization / creativity.** Midjourney: `--style raw --stylize 50`. Other tools: pick the *photorealistic / photo* mode and a low creativity or guidance-to-style setting. Highly stylized settings are what create the plastic, over-smooth look.
- **Add a real style reference.** If your tool accepts multiple references, attach one or two real beauty-campaign photographs you like (for lighting and surface realism only, not to copy a brand), in addition to the logo.
- **Re-use your best result.** Once one `-main` shot looks right, attach it as the reference for every other image of that product, and for the hero, routine and range images.
- **Real surfaces beat flat gradients.** These prompts specify honed stone, lime-washed plaster, fluted glass, water droplets, eucalyptus shadows and visible material detail. Keep them: they are what stops it looking like a render.
- **Judge it at 100%.** Check for: soft translucent glass, believable shadows, ribbing and seam details, uneven natural highlights, slight asymmetry. If everything is perfectly smooth and symmetrical, regenerate.

## The look and feel (what every image must match)

The site is **bold, clean, fresh and modern**: huge heavy sans-serif headlines, full-width colour bands, lots of white and mint, teal accents and one deep slate for contrast. The photography should feel like a high-end beauty campaign: tactile, restrained, bright, airy and real.

| Role | Colour |
| --- | --- |
| Slate | `#5d737e` |
| Teal | `#64b6ac` |
| Aqua | `#c0fdfb` |
| Mint | `#daffef` |
| Near-white | `#fcfffd` |
| Deep slate (printed text, tiny dark details, deep shadows only) | `#22323a` |

- **Light:** one large soft window-style source from the upper left; shadows fall to the lower right; identical on every image.
- **Surfaces:** honed pale-mint limestone, lime-washed teal plaster walls with trowel texture, fluted glass, glossy pale-mint acrylic for packshots, real water droplets.
- **Materials:** soft-touch matte plastic, thick frosted glass, brushed matte slate collars, finely ribbed slate lids and caps.
- **Props (real and minimal):** a glass of water, smooth river stones, a pure white cotton towel, eucalyptus-branch shadows.
- **Never:** beige or warm tones, gold, pink, HDR, glow, lens flare, heavy film grain, vintage looks, italic or script lettering, people, hands or faces.

## The packaging design (so every product looks premium and consistent)

**No stickers and no white label panels.** Graphics are printed directly onto each pack (matte silk-screen ink, deep slate `#22323a`). Every product shares one restrained layout:

1. **Upper third:** the logo, small and centered, about 40 to 45 percent of the pack width.
2. **Middle:** bare material (frosted glass, matte plastic). Empty space is what makes it feel premium.
3. **Lower third, centered:** product name in bold geometric sans, then tiny widely spaced capitals for the product type, a hairline rule, tiny capitals for key ingredients, and a last row with a small sun/moon glyph (when to use) on the left and the size on the right.

| Product | Body | Accent | Printed text |
| --- | --- | --- | --- |
| Pure Balance Gel Cleanser | Soft-touch matte near-white plastic pump bottle | matte slate pump head | **Pure Balance** · GEL CLEANSER · GLYCERIN · PANTHENOL · ALOE VERA · 150 ML / 5.07 FL OZ |
| Cloudburst Hydrating Serum | Thick-walled frosted near-white glass dropper bottle | matte teal bulb on a brushed slate collar | **Cloudburst** · HYDRATING SERUM · HYALURONIC ACID · GLYCERIN · PANTHENOL · 30 ML / 1.01 FL OZ |
| Barrier Repair Moisturizer | Heavy frosted near-white glass jar | matte slate ribbed lid | **Barrier Repair** · MOISTURIZER · CERAMIDES · SQUALANE · NIACINAMIDE · 50 ML / 1.69 FL OZ |
| Clarity Renewal Serum | Frosted pale-aqua glass dropper bottle | matte slate bulb on a brushed collar | **Clarity** · RENEWAL SERUM · NIACINAMIDE · ZINC PCA · PANTHENOL · 30 ML / 1.01 FL OZ |
| Daily Veil SPF 50 | Matte near-white laminate squeeze tube | matte slate flip cap | **Daily Veil SPF 50** · DAILY SUNSCREEN · 50 ML / 1.69 FL OZ |
| Overnight Recovery Mask | Frosted pale-mint glass jar | matte slate ribbed lid | **Overnight Recovery Mask** · NIGHT TREATMENT · SQUALANE · GLYCERIN · CERAMIDES · 60 ML / 2.03 FL OZ |

Bodies are all light (near-white, pale aqua or pale mint) on purpose: the logo's lettering is dark, so it must print on a light surface. The slate caps, lids and the teal bulb give each product its contrast and the range a common look.

## Logo rules

The logo is a **teal glass lotus** with five pointed petals inside a **thin rectangular frame**, with **NOVAXBEAUTY** in widely spaced bold dark capitals across the middle (transparent PNG, dark lettering).

- Print it only on **light surfaces**. Never on a dark body or dark backdrop.
- It must be **reproduced exactly**: no redrawing, recolouring, stretching or extra words.
- Images marked *No logo* (textures, ingredients, abstract backgrounds) must not show the logo or any text.

## Plan B: guaranteed-exact logo and typography (recommended)

AI image tools often garble small print or subtly redraw logos. The fix that always works: **generate the product with a blank print area, then add the real logo and type yourself** in Canva, Figma or Photoshop.

1. In the prompt, replace the whole printing paragraph (from *Packaging graphics are printed directly…* to *…never italic and never script.*) with: **"The front of the pack is completely blank: no logo, no text, no label, just clean bare material, ready for graphics to be added later."**
2. Place the real logo file (`public/images/brand/logo.png`) on the pack. Set the layer to *Multiply*, add a very slight curve warp so it follows the body, and soften the edges by 0.3 px so it looks printed.
3. Add the text in **Plus Jakarta Sans** (free on Google Fonts), colour `#22323a`: name in ExtraBold, type line in Bold with wide letter-spacing, ingredients and size in SemiBold at a tiny size.
4. Use this layout, measured from the top of the printable body (bottles and tube) as a percentage of its height:

| Element | Position | Size |
| --- | --- | --- |
| Logo | top at 14% | 42% of pack width |
| Product name | baseline at 64% | cap height about 3.5% of height |
| Type line (tiny capitals) | 70% | about 1.6% of height, tracking +180 |
| Hairline rule | 74% | 38% of pack width |
| Key ingredients (tiny capitals) | 78% | about 1.4% of height |
| Use glyph (left) and size (right) | 86% | about 1.4% of height |

   On the wide jars, put the logo at 22% down the front face and the text block between 50% and 80%.
5. Export, and use that finished `-main` shot as the reference for all the other images of the product.

## Universal negative prompt

Use this wherever your tool has a *negative prompt* field. If it doesn't, append it as: *Avoid: …*

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

## All images at a glance

| # | File | Final size | Ratio to generate | Packaging / logo |
| --- | --- | --- | --- | --- |
| 1 | `brand/home-hero-desktop.webp` | 2400 × 1400 px | 12:7 (16:9) | Yes |
| 2 | `brand/home-hero-mobile.webp` | 1200 × 1600 px | 3:4 (3:4) | Yes |
| 3 | `brand/brand-texture-editorial.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 4 | `brand/daily-ritual.webp` | 2400 × 1400 px | 12:7 (16:9) | Yes |
| 5 | `brand/about-editorial.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 6 | `brand/newsletter-banner.webp` | 2000 × 2000 px | 1:1 (1:1) | No |
| 7 | `ingredients/ingredient-hydration.webp` | 1200 × 1500 px | 4:5 (4:5) | No |
| 8 | `ingredients/ingredient-barrier.webp` | 1200 × 1500 px | 4:5 (4:5) | No |
| 9 | `ingredients/ingredient-renewal.webp` | 1200 × 1500 px | 4:5 (4:5) | No |
| 10 | `products/routine-daily-essentials.webp` | 2400 × 1500 px | 16:10 (16:9) | Yes |
| 11 | `products/routine-morning.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 12 | `products/routine-evening.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 13 | `products/pure-balance-cleanser-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 14 | `products/pure-balance-cleanser-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 15 | `products/pure-balance-cleanser-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 16 | `products/pure-balance-cleanser-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 17 | `products/cloudburst-serum-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 18 | `products/cloudburst-serum-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 19 | `products/cloudburst-serum-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 20 | `products/cloudburst-serum-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 21 | `products/barrier-repair-moisturizer-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 22 | `products/barrier-repair-moisturizer-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 23 | `products/barrier-repair-moisturizer-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 24 | `products/barrier-repair-moisturizer-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 25 | `products/clarity-renewal-serum-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 26 | `products/clarity-renewal-serum-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 27 | `products/clarity-renewal-serum-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 28 | `products/clarity-renewal-serum-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 29 | `products/daily-veil-spf-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 30 | `products/daily-veil-spf-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 31 | `products/daily-veil-spf-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 32 | `products/daily-veil-spf-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |
| 33 | `products/overnight-recovery-mask-main.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 34 | `products/overnight-recovery-mask-detail.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 35 | `products/overnight-recovery-mask-lifestyle.webp` | 1600 × 2000 px | 4:5 (4:5) | Yes |
| 36 | `products/overnight-recovery-mask-texture.webp` | 1600 × 2000 px | 4:5 (4:5) | No |

---

## Brand

### 1. `brand/home-hero-desktop.webp`

- **Save as:** `public/images/brand/home-hero-desktop.webp`
- **Final size:** 2400 × 1400 px (aspect ratio 12:7)
- **Generator aspect ratio:** 16:9 (then crop the sides slightly to 12:7)  ·  Midjourney: `--ar 16:9`
- **Where it is used:** Homepage hero, full-bleed across the whole screen. The big headline is overlaid on the LEFT in dark ink. On most screens the image is shown a little wider than 12:7, so the top and bottom ~10% can be cropped.
- **Composition and safe areas:** Keep the LEFT 45% bright, calm and uncluttered (bare wall and bare ledge) because dark headline text sits there. Group the products on the RIGHT half, inside the vertical middle 80%, with the right-most product at least 8% away from the right edge (edge trimming removes a margin).
- **Attach as reference:** Logo + the five product main shots shown (Cleanser, Cloudburst, Clarity, Barrier Repair, Daily Veil).
- **Logo:** Logo is printed on every product in the scene (see print system).

**Prompt**

```
Cinematic beauty campaign photograph, wide banner. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Five skincare products are arranged naturally on the RIGHT half of a honed pale-mint limestone ledge, with varied heights, a slight stagger and overlapping depth rather than a rigid line: a tall near-white pump bottle with a slate pump, a frosted near-white glass dropper bottle with a teal bulb, a frosted pale-aqua glass dropper bottle with a slate bulb, a heavy frosted glass jar with a slate ribbed lid in the front, and a near-white squeeze tube on its slate cap leaning slightly at the far right. For realism: a few real water droplets on the stone, a small natural smear of cream and a bead of clear gel on the ledge in front of the products. The wall behind is lime-washed plaster in soft teal-to-aqua with visible hand-trowelled texture; a hard-edged window-frame light and the soft shadow of a eucalyptus branch fall across it from the upper left, and a fluted glass panel behind the right group refracts the light. The LEFT 45 percent of the frame is only bare, bright, calm wall and empty ledge, so a headline can be placed there. 50mm lens at f/5.6, eye level. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the body of each product in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Pure Balance" in a bold geometric sans-serif, then tiny widely spaced capitals "GEL CLEANSER", then a hairline rule, then tiny capitals "GLYCERIN · PANTHENOL · ALOE VERA", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "150 ML / 5.07 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Every product carries the same restrained printed layout, scaled to its size. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 16:9, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 2. `brand/home-hero-mobile.webp`

- **Save as:** `public/images/brand/home-hero-mobile.webp`
- **Final size:** 1200 × 1600 px (aspect ratio 3:4)
- **Generator aspect ratio:** 3:4  ·  Midjourney: `--ar 3:4`
- **Where it is used:** Homepage hero on phones. The image sits ABOVE the headline and its bottom fades into the pale aqua page (#c0fdfb).
- **Composition and safe areas:** Products in the TOP 60% of the frame, centered. Keep the BOTTOM 38% a calm, empty, pale aqua surface (bare ledge fading to a flat light aqua) with no objects.
- **Attach as reference:** Logo + the four product main shots shown (Cleanser, Daily Veil, Cloudburst, Barrier Repair).
- **Logo:** Logo is printed on every product in the scene.

**Prompt**

```
Beauty campaign photograph, portrait, made for a phone screen. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Four skincare products arranged naturally in the upper 60 percent of the frame on a honed pale-mint limestone ledge: a tall near-white pump bottle with a slate pump at left-back, a near-white squeeze tube on its slate cap at right-back, a frosted near-white glass dropper bottle with a teal bulb in the center, and a heavy frosted glass jar with a slate ribbed lid in front, with a few real water droplets and a small natural smear of cream on the stone. Behind them a lime-washed plaster wall in soft aqua and teal with visible trowel texture and a soft eucalyptus-branch shadow from the upper left. The lower 38 percent of the frame is a calm, empty stone surface that gradually fades to flat pale aqua #c0fdfb at the bottom edge, with no objects. 50mm lens at f/5.6. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the body of each product in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Pure Balance" in a bold geometric sans-serif, then tiny widely spaced capitals "GEL CLEANSER", then a hairline rule, then tiny capitals "GLYCERIN · PANTHENOL · ALOE VERA", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "150 ML / 5.07 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 3:4, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 3. `brand/brand-texture-editorial.webp`

- **Save as:** `public/images/brand/brand-texture-editorial.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Left half of the dark philosophy band on the homepage (full height, edge to edge), next to a deep slate #22323a panel.
- **Composition and safe areas:** The subject can fill the frame. Keep it mid-tone so it separates from the dark panel. No packaging.
- **Attach as reference:** Do not attach the logo.
- **Logo:** None. No logo or text in this image.

**Prompt**

```
Editorial macro photograph of real skincare texture. A thick, glossy white-mint cream swipe with sculpted soft peaks and a satin finish sweeps diagonally across a glossy slate-teal #5d737e ceramic tile, with the natural slightly irregular edges and tiny surface ridges of real cream. 100mm macro lens at f/9, focus-stacked, directional soft light from the upper left giving soft specular highlights and deep soft teal shadows. Overall mid-tone, bold and graphic, like a beauty magazine texture spread. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No packaging, no logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

### 4. `brand/daily-ritual.webp`

- **Save as:** `public/images/brand/daily-ritual.webp`
- **Final size:** 2400 × 1400 px (aspect ratio 12:7)
- **Generator aspect ratio:** 16:9 (then crop the sides slightly to 12:7)  ·  Midjourney: `--ar 16:9`
- **Where it is used:** Full-bleed campaign band on the homepage ('Skincare that gets out of the way'). White headline sits over the LEFT half with a dark scrim over it. On phones only the centre of the image shows.
- **Composition and safe areas:** Keep the LEFT 50% calm, mid-to-dark and uncluttered. Put the hero bottle at about 62 to 72 percent from the left so it still shows when cropped on phones. Subject inside the vertical middle 80%.
- **Attach as reference:** Logo + the Cloudburst main shot.
- **Logo:** Logo printed on the bottle.

**Prompt**

```
Wide campaign photograph of a calm morning ritual. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. A frosted near-white glass dropper bottle with a matte teal bulb (the Cloudburst serum) stands on a honed pale-mint stone tray at about two thirds from the left, with a clear glass of water just behind it on the right, a smooth slate river stone on its left, and a few real water droplets on the stone. Natural morning sun enters from the upper left through a window, casting a hard-edged window-frame shadow and the soft shadow of a eucalyptus branch across a mid-tone teal lime-washed plaster wall (slate #5d737e to teal #64b6ac, visible trowel texture). The left half of the frame is bare wall and bare stone, calm and uncluttered. 50mm lens at f/4, slight depth of field. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 16:9, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 5. `brand/about-editorial.webp`

- **Save as:** `public/images/brand/about-editorial.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Our Philosophy page intro image, shown about 546 px wide with 8px rounded corners next to the huge headline.
- **Composition and safe areas:** Subject centered with a little room around it. Nothing important within 5% of the edges.
- **Attach as reference:** Logo + Cloudburst and Barrier Repair main shots.
- **Logo:** Logo printed on both products.

**Prompt**

```
Editorial sculptural still-life photograph. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. A frosted near-white glass dropper bottle with a matte teal bulb stands on a tall honed near-white stone cylinder plinth. In front and lower, a heavy frosted glass jar with a slate ribbed lid rests on a shorter honed pale-mint stone plinth. A smooth white stone sphere and a smooth teal river stone sit on the floor, with a few real water droplets on the stone. Behind them, an arched niche recessed into a lime-washed teal plaster wall with real trowel texture; the floor is pale honed mint stone. Soft window light from the upper left, long soft shadows to the lower right, slight natural asymmetry. 85mm lens at f/5.6. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the front of each product in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 6. `brand/newsletter-banner.webp`

- **Save as:** `public/images/brand/newsletter-banner.webp`
- **Final size:** 2000 × 2000 px (aspect ratio 1:1)
- **Generator aspect ratio:** 1:1  ·  Midjourney: `--ar 1:1`
- **Where it is used:** Right side of the teal newsletter band (about 40% of the width, cropped toward the right). On phones it appears as a short wide strip below the form. NOTE: this is a square image now (the original placeholder size was 2400×1000).
- **Composition and safe areas:** Calm and abstract. Keep the key shapes in the RIGHT 60% of the frame. No products, no text.
- **Attach as reference:** Do not attach the logo.
- **Logo:** None. No logo or text in this image.

**Prompt**

```
Quiet atmospheric photograph of a lime-washed slate-teal #5d737e plaster wall with visible hand-trowelled texture, with the soft shadow of a leafy eucalyptus branch cast diagonally across it by gentle window light from the upper left, and a faint soft teal #64b6ac glow. The leaf shadows are concentrated in the right 60 percent of the frame; the left side is smooth and quiet. 85mm lens, soft focus on the leaf shadow edges. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No products, no objects, no logo, no text, no people. Aspect ratio 1:1, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Ingredients

### 7. `ingredients/ingredient-hydration.webp`

- **Save as:** `public/images/ingredients/ingredient-hydration.webp`
- **Final size:** 1200 × 1500 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Ingredient spotlight on the homepage (staggered column 01) and the Hydration section of the Ingredients page. Cropped to a wider 5:4 centre crop on phones.
- **Composition and safe areas:** Keep the main droplet near the centre so the 5:4 centre crop still works.
- **Attach as reference:** Do not attach the logo.
- **Logo:** None. No logo or text in this image.

**Prompt**

```
Macro photograph of hydration: clear glossy gel droplets and pearls of different sizes resting on a wet, matte pale-mint #daffef stone surface, one large central droplet with real refraction and a bright specular highlight, many small beads around it, tiny natural imperfections in their shapes, a soft aqua #c0fdfb to teal #64b6ac light cast through the gel. 100mm macro lens at f/5.6, very shallow depth of field, soft side light from the upper left. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No packaging, no logo, no text. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

### 8. `ingredients/ingredient-barrier.webp`

- **Save as:** `public/images/ingredients/ingredient-barrier.webp`
- **Final size:** 1200 × 1500 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Ingredient spotlight on the homepage (column 02) and the Barrier section of the Ingredients page. Cropped to 5:4 on phones.
- **Composition and safe areas:** Keep the dish centered.
- **Attach as reference:** Do not attach the logo.
- **Logo:** None. No logo or text in this image.

**Prompt**

```
Top-down macro photograph of barrier comfort: a rich, thick white cream swirl with soft natural peaks in a shallow handmade ceramic dish (matte near-white with a pale mint #daffef glaze at the rim), resting on a honed slate #5d737e stone surface. The cream has a smooth satin finish with tiny natural irregularities. Soft window light from the upper left, gentle shadows to the lower right, 100mm macro lens at f/8, shallow depth of field. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No packaging, no logo, no text. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

### 9. `ingredients/ingredient-renewal.webp`

- **Save as:** `public/images/ingredients/ingredient-renewal.webp`
- **Final size:** 1200 × 1500 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Ingredient spotlight on the homepage (column 03) and the Renewal section of the Ingredients page. Cropped to 5:4 on phones.
- **Composition and safe areas:** Keep the falling droplet and the ripples near the centre.
- **Attach as reference:** Do not attach the logo.
- **Logo:** None. No logo or text in this image.

**Prompt**

```
High-speed macro photograph of renewal: a single teal-tinted serum droplet falling from a glass dropper tip into a still surface of clear liquid, creating fine concentric ripples and a tiny crown splash. Background a deep slate-teal gradient from #22323a to #5d737e, with a soft teal #64b6ac glow behind the droplet, crisp specular highlights, very shallow depth of field. 100mm macro lens, studio flash freezing the motion. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No packaging, no logo, no text. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Routine & range

### 10. `products/routine-daily-essentials.webp`

- **Save as:** `public/images/products/routine-daily-essentials.webp`
- **Final size:** 2400 × 1500 px (aspect ratio 16:10)
- **Generator aspect ratio:** 16:9 or 3:2 (then crop to 16:10)  ·  Midjourney: `--ar 16:9`
- **Where it is used:** Used three ways: (1) the 'New here?' banner on the Shop page, a very wide ~4:1 strip; (2) the wide banner at the top of the Our Philosophy page, cropped to 21:9; (3) fallback range image. All crop the TOP and BOTTOM heavily.
- **Composition and safe areas:** All six products in ONE row, centered vertically, none taller than 35 percent of the frame height, with generous bare wall above and bare stone below. Keep the row inside the middle 84% of the width (edge trimming removes a margin).
- **Attach as reference:** Logo + all six product main shots.
- **Logo:** Logo printed on every product.

**Prompt**

```
Wide product line-up photograph. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. All six NovaXBeauty products stand in one loosely spaced row on a long honed pale-mint limestone ledge, centered vertically, each no taller than 35 percent of the frame height, with large bare lime-washed plaster wall above and bare stone below. Left to right: (1) tall near-white pump bottle with a slate pump; (2) frosted near-white glass dropper bottle with a teal bulb; (3) heavy frosted glass jar with a slate ribbed lid; (4) frosted pale-aqua glass dropper bottle with a slate bulb; (5) near-white squeeze tube on its slate cap; (6) short wide frosted pale-mint glass jar with a slate ribbed lid. Natural spacing with slight irregularities, soft window light from the upper left, soft real shadows to the lower right, a soft eucalyptus-branch shadow on the wall, a few real water droplets on the stone. 70mm lens at f/8. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Each product carries its own printed layout exactly as in its reference photograph (logo small in the upper third, name and details in the lower third, printed directly on the body). Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 16:9, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 11. `products/routine-morning.webp`

- **Save as:** `public/images/products/routine-morning.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Left half of the 'Morning' routine panel on the homepage (full height, edge to edge). It crossfades with the evening image.
- **Composition and safe areas:** Group the products in the lower two thirds; leave the top third as bright, empty, airy wall.
- **Attach as reference:** Logo + the four morning product main shots (Cleanser, Cloudburst, Barrier Repair, Daily Veil).
- **Logo:** Logo printed on every product.

**Prompt**

```
Bright, airy morning still-life photograph. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Four skincare products grouped together naturally on a honed pale-mint limestone surface: a tall near-white pump bottle with a slate pump at left, a frosted near-white glass dropper bottle with a teal bulb at center-left, a heavy frosted glass jar with a slate ribbed lid in front, and a near-white squeeze tube on its slate cap at right, with one smooth white pebble and a few real water droplets on the stone. Fresh morning daylight from a window on the upper left; the wall is lime-washed near-white to pale aqua plaster with subtle texture and a soft leaf shadow; the top third of the frame is bare bright wall. 70mm lens at f/6.3. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the body of each product in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 12. `products/routine-evening.webp`

- **Save as:** `public/images/products/routine-evening.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Left half of the 'Evening' routine panel on the homepage, same layout as the morning image so the crossfade feels consistent.
- **Composition and safe areas:** Same composition logic as the morning image: products in the lower two thirds, top third calm. Deeper, calmer mood but still fresh, not black.
- **Attach as reference:** Logo + the four evening product main shots (Cleanser, Clarity, Barrier Repair, Overnight Mask).
- **Logo:** Logo printed on every product.

**Prompt**

```
Calm evening still-life photograph, deeper and moodier but still fresh. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. Four skincare products grouped together naturally on a honed pale-mint stone surface: a tall near-white pump bottle with a slate pump at left, a frosted pale-aqua glass dropper bottle with a slate bulb at center-left, a heavy frosted glass jar with a slate ribbed lid in front, and a short wide frosted pale-mint glass jar with a slate ribbed lid at right, with a softly folded pure white towel behind and a few real water droplets on the stone. The wall is deep slate lime-washed plaster (#374952 to #5d737e) with a gentle teal #64b6ac glow and a soft cool light from the upper left; the products stay bright and crisp against it; the top third of the frame is calm bare wall. 70mm lens at f/6.3. Match the packaging of the attached product reference photographs exactly (same bodies, same caps, same printed layout). Packaging graphics are printed directly onto the body of each product in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Clarity" in a bold geometric sans-serif, then tiny widely spaced capitals "RENEWAL SERUM", then a hairline rule, then tiny capitals "NIACINAMIDE · ZINC PCA · PANTHENOL", and a final small row: a tiny moon glyph with the letters PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

---

## Pure Balance Gel Cleanser

### 13. `products/pure-balance-cleanser-main.webp`

- **Save as:** `public/images/products/pure-balance-cleanser-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Pure Balance Gel Cleanser. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a tall slim pump bottle in soft-touch matte near-white plastic with a gently rounded shoulder, thick-walled and very slightly translucent near the base so the gel level is faintly visible, topped with a matte slate #5d737e pump head with a precision-moulded collar and a short angled spout (about 1 to 3.2 width to height). Packaging graphics are printed directly onto the front of the bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Pure Balance" in a bold geometric sans-serif, then tiny widely spaced capitals "GEL CLEANSER", then a hairline rule, then tiny capitals "GLYCERIN · PANTHENOL · ALOE VERA", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "150 ML / 5.07 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 62 percent of the frame height, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 14. `products/pure-balance-cleanser-detail.webp`

- **Save as:** `public/images/products/pure-balance-cleanser-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Pure Balance Gel Cleanser main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the pump head, its moulded collar and threads and the upper shoulder of the bottle, with the logo and the top of the printed text, from Pure Balance Gel Cleanser. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a tall slim pump bottle in soft-touch matte near-white plastic with a gently rounded shoulder, thick-walled and very slightly translucent near the base so the gel level is faintly visible, topped with a matte slate #5d737e pump head with a precision-moulded collar and a short angled spout (about 1 to 3.2 width to height). Packaging graphics are printed directly onto the front of the bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Pure Balance" in a bold geometric sans-serif, then tiny widely spaced capitals "GEL CLEANSER", then a hairline rule, then tiny capitals "GLYCERIN · PANTHENOL · ALOE VERA", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "150 ML / 5.07 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the fine ridges of the pump collar, the thread line, a tiny pearl of clear gel at the spout tip, the soft matte plastic grain. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 15. `products/pure-balance-cleanser-lifestyle.webp`

- **Save as:** `public/images/products/pure-balance-cleanser-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Pure Balance Gel Cleanser main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Pure Balance Gel Cleanser placed on a honed pale-mint limestone slab beside a bathroom basin. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a tall slim pump bottle in soft-touch matte near-white plastic with a gently rounded shoulder, thick-walled and very slightly translucent near the base so the gel level is faintly visible, topped with a matte slate #5d737e pump head with a precision-moulded collar and a short angled spout (about 1 to 3.2 width to height). Packaging graphics are printed directly onto the front of the bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Pure Balance" in a bold geometric sans-serif, then tiny widely spaced capitals "GEL CLEANSER", then a hairline rule, then tiny capitals "GLYCERIN · PANTHENOL · ALOE VERA", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "150 ML / 5.07 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: a clear drinking glass of water on the left, a neatly rolled pure white cotton towel behind, a few real water droplets on the stone. Light: soft morning window light from the upper left, with the blurred shadow of a eucalyptus branch moving across the wall. Backdrop: a lime-washed plaster wall in soft teal with a visible hand-trowelled texture. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 16. `products/pure-balance-cleanser-texture.webp`

- **Save as:** `public/images/products/pure-balance-cleanser-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Pure Balance Gel Cleanser: a clear aqua cleansing gel: one glossy dome-shaped dollop and a short swipe, translucent with a few tiny trapped air bubbles and a soft rim of foam, resting on a smooth near-white glazed ceramic tile. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: aqua #c0fdfb, mint #daffef and near-white #fcfffd with a hint of teal #64b6ac. Optional: a tiny out-of-focus, unprinted edge of the pump bottle enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Cloudburst Hydrating Serum

### 17. `products/cloudburst-serum-main.webp`

- **Save as:** `public/images/products/cloudburst-serum-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Cloudburst Hydrating Serum. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted near-white glass with a soft translucent glow where the serum sits, a matte teal #64b6ac rubber bulb on a brushed matte slate #5d737e collar, and the glass pipette faintly visible inside the bottle. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 62 percent of the frame height, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 18. `products/cloudburst-serum-detail.webp`

- **Save as:** `public/images/products/cloudburst-serum-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Cloudburst Hydrating Serum main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the teal rubber bulb, the brushed slate collar and the frosted glass shoulder, with the logo and the top of the printed text, from Cloudburst Hydrating Serum. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted near-white glass with a soft translucent glow where the serum sits, a matte teal #64b6ac rubber bulb on a brushed matte slate #5d737e collar, and the glass pipette faintly visible inside the bottle. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the subtle texture of the matte rubber bulb, the brushed metal collar, the pipette seen through frosted glass, a tiny drop forming at the tip. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 19. `products/cloudburst-serum-lifestyle.webp`

- **Save as:** `public/images/products/cloudburst-serum-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Cloudburst Hydrating Serum main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Cloudburst Hydrating Serum placed on a fluted glass shelf over a honed pale-mint stone counter. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted near-white glass with a soft translucent glow where the serum sits, a matte teal #64b6ac rubber bulb on a brushed matte slate #5d737e collar, and the glass pipette faintly visible inside the bottle. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Cloudburst" in a bold geometric sans-serif, then tiny widely spaced capitals "HYDRATING SERUM", then a hairline rule, then tiny capitals "HYALURONIC ACID · GLYCERIN · PANTHENOL", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: one smooth slate river stone beside the bottle and a few perfectly round real water droplets on the surface. Light: cool clean morning light from a window on the upper left, with soft refraction through the fluted glass. Backdrop: a teal lime-washed wall fading to soft aqua. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 20. `products/cloudburst-serum-texture.webp`

- **Save as:** `public/images/products/cloudburst-serum-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Cloudburst Hydrating Serum: a lightweight, water-clear serum: a single glossy bead, a short thin streak and a few perfectly round droplets, with a glass dropper tip releasing one drop at the top of the frame, resting on a pale aqua matte stone surface. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: aqua #c0fdfb, mint #daffef and teal #64b6ac highlights. Optional: a tiny out-of-focus, unprinted edge of the dropper bottle enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Barrier Repair Moisturizer

### 21. `products/barrier-repair-moisturizer-main.webp`

- **Save as:** `public/images/products/barrier-repair-moisturizer-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Barrier Repair Moisturizer. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a heavy, thick-walled frosted near-white glass cream jar with a softly rounded shoulder and a matte slate #5d737e screw lid with fine vertical ribbing around its edge, the jar about 1.7 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Barrier Repair" in a bold geometric sans-serif, then tiny widely spaced capitals "MOISTURIZER", then a hairline rule, then tiny capitals "CERAMIDES · SQUALANE · NIACINAMIDE", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 58 percent of the frame width, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 22. `products/barrier-repair-moisturizer-detail.webp`

- **Save as:** `public/images/products/barrier-repair-moisturizer-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Barrier Repair Moisturizer main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the ribbed lid edge, the rim and the upper front of the jar with the logo and the top of the printed text, seen from a three-quarter angle, from Barrier Repair Moisturizer. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a heavy, thick-walled frosted near-white glass cream jar with a softly rounded shoulder and a matte slate #5d737e screw lid with fine vertical ribbing around its edge, the jar about 1.7 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Barrier Repair" in a bold geometric sans-serif, then tiny widely spaced capitals "MOISTURIZER", then a hairline rule, then tiny capitals "CERAMIDES · SQUALANE · NIACINAMIDE", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the fine vertical ribbing of the lid, the thin gap where the lid meets the jar, the thickness of the frosted glass wall at the rim. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 23. `products/barrier-repair-moisturizer-lifestyle.webp`

- **Save as:** `public/images/products/barrier-repair-moisturizer-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Barrier Repair Moisturizer main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Barrier Repair Moisturizer placed on two stacked honed round stone plinths, one pale mint and one near-white. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a heavy, thick-walled frosted near-white glass cream jar with a softly rounded shoulder and a matte slate #5d737e screw lid with fine vertical ribbing around its edge, the jar about 1.7 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Barrier Repair" in a bold geometric sans-serif, then tiny widely spaced capitals "MOISTURIZER", then a hairline rule, then tiny capitals "CERAMIDES · SQUALANE · NIACINAMIDE", and a final small row: a tiny sun and moon glyph with the letters AM + PM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: one smooth white pebble and a single sprig of eucalyptus lying beside the plinth. Light: soft diffused window light from the upper left with a hard-edged window-frame shadow on the wall. Backdrop: a lime-washed slate-teal plaster wall with subtle texture. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 24. `products/barrier-repair-moisturizer-texture.webp`

- **Save as:** `public/images/products/barrier-repair-moisturizer-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Barrier Repair Moisturizer: a thick, cushiony white cream swirl with soft sculpted peaks and a smooth satin finish, slightly irregular like real cream just scooped from a jar, resting on a honed mint #daffef stone surface. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: near-white #fcfffd, mint #daffef and aqua #c0fdfb with soft teal shadows. Optional: a tiny out-of-focus, unprinted edge of the jar lid enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Clarity Renewal Serum

### 25. `products/clarity-renewal-serum-main.webp`

- **Save as:** `public/images/products/clarity-renewal-serum-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Clarity Renewal Serum. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted glass tinted a very pale aqua #c0fdfb (mostly white), a matte slate #5d737e rubber bulb on a brushed matte slate collar (this differs from the teal-bulb Cloudburst bottle), the glass pipette faintly visible inside. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Clarity" in a bold geometric sans-serif, then tiny widely spaced capitals "RENEWAL SERUM", then a hairline rule, then tiny capitals "NIACINAMIDE · ZINC PCA · PANTHENOL", and a final small row: a tiny moon glyph with the letters PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 62 percent of the frame height, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 26. `products/clarity-renewal-serum-detail.webp`

- **Save as:** `public/images/products/clarity-renewal-serum-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Clarity Renewal Serum main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the slate bulb, the brushed collar and the pale aqua frosted glass shoulder, with the logo and the top of the printed text, from Clarity Renewal Serum. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted glass tinted a very pale aqua #c0fdfb (mostly white), a matte slate #5d737e rubber bulb on a brushed matte slate collar (this differs from the teal-bulb Cloudburst bottle), the glass pipette faintly visible inside. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Clarity" in a bold geometric sans-serif, then tiny widely spaced capitals "RENEWAL SERUM", then a hairline rule, then tiny capitals "NIACINAMIDE · ZINC PCA · PANTHENOL", and a final small row: a tiny moon glyph with the letters PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the matte rubber of the slate bulb, the brushed collar, the frosted glass fading to clear at the shoulder. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 27. `products/clarity-renewal-serum-lifestyle.webp`

- **Save as:** `public/images/products/clarity-renewal-serum-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Clarity Renewal Serum main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Clarity Renewal Serum placed on a honed slate-grey stone slab. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a 30 ml dropper bottle in thick-walled frosted glass tinted a very pale aqua #c0fdfb (mostly white), a matte slate #5d737e rubber bulb on a brushed matte slate collar (this differs from the teal-bulb Cloudburst bottle), the glass pipette faintly visible inside. Packaging graphics are printed directly onto the front of the glass bottle in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Clarity" in a bold geometric sans-serif, then tiny widely spaced capitals "RENEWAL SERUM", then a hairline rule, then tiny capitals "NIACINAMIDE · ZINC PCA · PANTHENOL", and a final small row: a tiny moon glyph with the letters PM on the left and "30 ML / 1.01 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: a clear tumbler of water and the soft shadow of a single thin leaf cast across the wall. Light: calm, even daylight from the upper left with a faint aqua glow bouncing off the wall. Backdrop: a teal lime-washed wall with a soft aqua glow behind the bottle. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 28. `products/clarity-renewal-serum-texture.webp`

- **Save as:** `public/images/products/clarity-renewal-serum-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Clarity Renewal Serum: a smooth, very slightly opaque pale-teal fluid serum: a slow drip running down from a glass dropper tip and a thin glossy swipe beside it, resting on a honed near-white stone surface. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: pale teal, aqua #c0fdfb and near-white #fcfffd. Optional: a tiny out-of-focus, unprinted edge of the dropper bottle enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Daily Veil SPF 50

### 29. `products/daily-veil-spf-main.webp`

- **Save as:** `public/images/products/daily-veil-spf-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Daily Veil SPF 50. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a slim squeeze tube in matte near-white laminate with a flat welded top seam showing fine ridges, standing upright on a matte slate #5d737e flip-top cap (cap down), about 1 to 3 width to height. Packaging graphics are printed directly onto the front of the tube in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Daily Veil SPF 50" in a bold geometric sans-serif, then tiny widely spaced capitals "DAILY SUNSCREEN", then a hairline rule, and a final small row: a tiny sun glyph with the letters AM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 62 percent of the frame height, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 30. `products/daily-veil-spf-detail.webp`

- **Save as:** `public/images/products/daily-veil-spf-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Daily Veil SPF 50 main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the flat welded top seam, the cap and the upper part of the tube with the logo and the printed text, from Daily Veil SPF 50. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a slim squeeze tube in matte near-white laminate with a flat welded top seam showing fine ridges, standing upright on a matte slate #5d737e flip-top cap (cap down), about 1 to 3 width to height. Packaging graphics are printed directly onto the front of the tube in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Daily Veil SPF 50" in a bold geometric sans-serif, then tiny widely spaced capitals "DAILY SUNSCREEN", then a hairline rule, and a final small row: a tiny sun glyph with the letters AM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the fine ridges of the welded seam, the hinge of the flip cap, the soft micro-texture of the matte laminate. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 31. `products/daily-veil-spf-lifestyle.webp`

- **Save as:** `public/images/products/daily-veil-spf-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Daily Veil SPF 50 main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Daily Veil SPF 50 placed on a honed pale-mint stone counter. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a slim squeeze tube in matte near-white laminate with a flat welded top seam showing fine ridges, standing upright on a matte slate #5d737e flip-top cap (cap down), about 1 to 3 width to height. Packaging graphics are printed directly onto the front of the tube in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Daily Veil SPF 50" in a bold geometric sans-serif, then tiny widely spaced capitals "DAILY SUNSCREEN", then a hairline rule, and a final small row: a tiny sun glyph with the letters AM on the left and "50 ML / 1.69 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: one smooth slate stone beside the tube. Light: strong clean sunlight casting crisp, hard-edged diagonal window-frame shadows across the wall and the counter. Backdrop: a bright aqua lime-washed wall fading to teal at the bottom. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 32. `products/daily-veil-spf-texture.webp`

- **Save as:** `public/images/products/daily-veil-spf-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Daily Veil SPF 50: a smooth white lotion ribbon swiped in a gentle S-curve, evenly blended with silky opacity, a soft satin sheen and a slightly thicker bead at one end, resting on a pale aqua #c0fdfb matte stone surface. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: near-white #fcfffd, aqua #c0fdfb and mint #daffef. Optional: a tiny out-of-focus, unprinted edge of the tube cap enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Overnight Recovery Mask

### 33. `products/overnight-recovery-mask-main.webp`

- **Save as:** `public/images/products/overnight-recovery-mask-main.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** THE most important image for this product: the shop listing card, homepage cards, search results, cart, routine lists and the first image in the product gallery. Shown at 4:5 everywhere, plus small thumbnails.
- **Composition and safe areas:** Keep the framing identical to the other five main shots: same camera distance, light, shadow and backdrop. Nothing within 8% of the edges.
- **Attach as reference:** Logo only (generate this one first).
- **Logo:** Logo printed on the pack. (Plan B: leave the print area blank and add the real logo in an editor, see the guide.)

**Prompt**

```
Premium e-commerce packshot photograph of Overnight Recovery Mask. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a short, wide, thick-walled frosted glass jar tinted a pale mint #daffef, with a matte slate #5d737e screw lid with fine vertical ribbing, the jar about 1.9 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Overnight Recovery Mask" in a bold geometric sans-serif, then tiny widely spaced capitals "NIGHT TREATMENT", then a hairline rule, then tiny capitals "SQUALANE · GLYCERIN · CERAMIDES", and a final small row: a tiny moon glyph with the letters PM on the left and "60 ML / 2.03 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. The product stands centered on a pale-mint glossy acrylic surface with a soft, faint reflection at its base, photographed straight-on with the camera slightly above (about 8 degrees), 100mm lens at f/11, about 58 percent of the frame width, with generous clean space around it. Lighting: one large softbox from the upper left with a white fill card on the right, giving a soft highlight edge on the left side of the product and gentle falloff; a soft grounded contact shadow and a fainter longer shadow to the lower right. Backdrop: a seamless paper sweep from near-white #fcfffd at the top to pale aqua #c0fdfb at the bottom with a subtle natural vignette. Nothing else in the frame. Keep it consistent with the other five packshots in this range. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 34. `products/overnight-recovery-mask-detail.webp`

- **Save as:** `public/images/products/overnight-recovery-mask-detail.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Second image in the product gallery and its thumbnail (the 'close-up').
- **Composition and safe areas:** Tight crop. The printed logo must be sharp and fully readable.
- **Attach as reference:** Logo + the Overnight Recovery Mask main shot.
- **Logo:** Logo printed on the pack and sharp.

**Prompt**

```
Macro detail photograph of the ribbed slate lid, the rim and the upper front of the pale mint jar with the logo and the top of the printed text, from Overnight Recovery Mask. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a short, wide, thick-walled frosted glass jar tinted a pale mint #daffef, with a matte slate #5d737e screw lid with fine vertical ribbing, the jar about 1.9 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Overnight Recovery Mask" in a bold geometric sans-serif, then tiny widely spaced capitals "NIGHT TREATMENT", then a hairline rule, then tiny capitals "SQUALANE · GLYCERIN · CERAMIDES", and a final small row: a tiny moon glyph with the letters PM on the left and "60 ML / 2.03 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Show real tactile detail: the fine ribbing of the lid, the thick frosted glass wall and its mint tint deepening at the base. The printed logo and typography are crisp and legible, the ink sitting matte on the surface and softly following the curvature. Tight crop with the product filling the frame on a slight diagonal; 100mm macro lens at f/5.6, very shallow depth of field so one corner falls softly out of focus; light skimming from the upper left reveals the surface texture. Background: soft out-of-focus pale aqua and mint bokeh. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 35. `products/overnight-recovery-mask-lifestyle.webp`

- **Save as:** `public/images/products/overnight-recovery-mask-lifestyle.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Third image in the product gallery and its thumbnail (the 'in context' shot).
- **Composition and safe areas:** Product in the lower-right third, calm bare backdrop above. The printed logo and name must face the camera and stay legible.
- **Attach as reference:** Logo + the Overnight Recovery Mask main shot.
- **Logo:** Logo printed on the pack and visible.

**Prompt**

```
Editorial lifestyle photograph: Overnight Recovery Mask placed on a honed pale-mint stone tray. This must look like a real photograph, not a render: an editorial beauty still life shot in a studio on a medium-format camera, lit by one large soft window-style light source from the upper left with gentle fill, giving believable soft shadows with natural falloff and a soft penumbra. Realistic material response: frosted glass with soft translucency and a thick wall, soft-touch matte plastic, brushed matte metal collars, finely ribbed caps, visible mould seams and thread detail, tiny real highlights. True-to-life proportions and scale, slight natural asymmetry and subtle imperfections, extremely fine natural sensor texture, neutral clean colour grading. Premium, modern, tactile and quietly confident, like a high-end beauty campaign. Colour palette: slate #5d737e, teal #64b6ac, aqua #c0fdfb, mint #daffef and near-white #fcfffd, plus a deep slate #22323a used only for printed text, tiny dark details and deep shadows. No warm, beige, cream, pink, yellow or gold tones anywhere. The product: a short, wide, thick-walled frosted glass jar tinted a pale mint #daffef, with a matte slate #5d737e screw lid with fine vertical ribbing, the jar about 1.9 times wider than it is tall. Packaging graphics are printed directly onto the front face of the glass jar in matte deep slate #22323a ink, like screen-printing on premium packaging: no sticker, no label plate, no white rectangle. The layout is restrained, with lots of bare material. The attached logo sits small and centered in the upper third, about 40 to 45 percent of the pack width. In the lower third, centered, the product name "Overnight Recovery Mask" in a bold geometric sans-serif, then tiny widely spaced capitals "NIGHT TREATMENT", then a hairline rule, then tiny capitals "SQUALANE · GLYCERIN · CERAMIDES", and a final small row: a tiny moon glyph with the letters PM on the left and "60 ML / 2.03 FL OZ" on the right. All lettering is upright sans-serif, never italic and never script. Use the attached logo exactly as supplied: a teal glass lotus with five pointed petals inside a thin rectangular frame, with NOVAXBEAUTY in widely spaced bold dark capitals across the middle. Reproduce it faithfully (same lotus, same proportions, same lettering and spacing). Do not redraw, recolour, restyle, stretch or add words to it. Props, minimal and real: a softly folded pure white cotton towel behind the jar. Light: dim, calm evening light with a soft cool glow from the upper left and deeper shadows than the other lifestyle shots. Backdrop: a deep slate lime-washed plaster wall (#374952 to #5d737e) with a gentle teal glow. Composition in a portrait frame: the product in the lower-right third with calm bare backdrop above, 85mm lens at f/4, soft depth of field with the backdrop gently blurred, natural slight asymmetry, restrained premium styling that feels lived-in and real, not staged symmetrically. Match the product in the attached main shot exactly. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging
```

### 36. `products/overnight-recovery-mask-texture.webp`

- **Save as:** `public/images/products/overnight-recovery-mask-texture.webp`
- **Final size:** 1600 × 2000 px (aspect ratio 4:5)
- **Generator aspect ratio:** 4:5  ·  Midjourney: `--ar 4:5`
- **Where it is used:** Fourth image in the product gallery and its thumbnail (the 'texture' shot).
- **Composition and safe areas:** The texture is the hero. If any packaging appears, only an out-of-focus unprinted edge in the lower-right corner.
- **Attach as reference:** Do not attach the logo (no logo or text should appear).
- **Logo:** None. No logo or readable text in this image.

**Prompt**

```
Macro texture photograph for Overnight Recovery Mask: a rich, dense mint-white night balm with a glossy swirl and soft sculpted peaks, creamy and nourishing, with the faint marks of a spatula, resting on a honed slate-teal #5d737e stone surface. Natural organic edges, realistic viscosity, fine micro air bubbles where the formula would have them, translucent areas catching the light, soft shadows. Shot from a 45 degree angle with a 100mm macro lens at f/9, focus-stacked, extremely sharp on the texture with shallow depth of field; soft window light from the upper left creating gentle specular highlights. Palette: mint #daffef, near-white #fcfffd, teal #64b6ac and slate #5d737e. Optional: a tiny out-of-focus, unprinted edge of the jar lid enters the lower-right corner. Not a 3D render, not CGI, not an illustration, not plasticky or waxy, no airbrushed gradient backdrop, no glow, no lens flare, no HDR, no oversaturation, no stock-photo look. No logo, no text, no hands. Aspect ratio 4:5, high-resolution photograph.
```

**Avoid**

```
3D render, CGI, illustration, cartoon, plastic look, airbrushed, flat gradient background, sticker label, white label panel, white rectangle on the pack, label plate, text errors, misspelled words, extra or invented text, extra logos, other brand names, distorted or redrawn logo, recoloured logo, italic or script lettering, warm or beige tones, gold, pink, yellow cast, heavy film grain, vintage look, HDR, lens flare, glow, cluttered background, people, hands, faces, watermark, duplicated products, deformed packaging, perfectly symmetrical staging, any logo, any text, any packaging print
```

---

## Before you add the images

- [ ] File name and folder match exactly (`.webp`, lowercase, same name as listed).
- [ ] Aspect ratio and size match, and the safe areas are respected (hero text area bare and calm, banner products in the middle band).
- [ ] Looks like a real photograph at 100%: translucent glass, believable shadows, tactile detail, slight asymmetry. No flat gradient backdrops.
- [ ] Packaging is printed directly on the body: **no sticker, no white label rectangle**.
- [ ] The logo on every pack is the real logo (correct lotus, correct spelling, nothing added), small and centered in the upper third.
- [ ] All six `-main` shots share the same camera distance, light and shadow, so the shop grid looks uniform.
- [ ] Colours stay inside the palette: no warm, beige or pink tones.
- [ ] No italic, script or invented text anywhere.
