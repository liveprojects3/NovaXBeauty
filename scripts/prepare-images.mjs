#!/usr/bin/env node
/**
 * Turns the images you generate into the exact files the site expects.
 *
 *   node scripts/prepare-images.mjs <input-folder> [--trim 7] [--quality 82] [--out <folder>]
 *
 * - Put your generated images in <input-folder>, named after the file they are
 *   for (any extension): e.g. cloudburst-serum-main.png, home-hero-desktop.jpg
 * - --trim N removes N percent from EVERY edge first (default 0). Use it to cut
 *   off a corner mark such as the Gemini sparkle while keeping the framing
 *   centred. 6 to 8 is usually enough; check one image, then raise it if the
 *   mark is still visible.
 * - Each image is then resized (cover crop) to the exact size the site uses and
 *   saved as .webp into public/images/<folder>/ (or --out).
 *
 * See IMAGE-PROMPTS.md for what each image should show.
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");

/** name -> [folder, width, height] (the sizes listed in IMAGE-PROMPTS.md) */
const TARGETS = {
  "home-hero-desktop": ["brand", 2400, 1400],
  "home-hero-mobile": ["brand", 1200, 1315],
  "brand-texture-editorial": ["brand", 1600, 2000],
  "daily-ritual": ["brand", 2400, 1400],
  "about-editorial": ["brand", 1536, 1536],
  "newsletter-banner": ["brand", 1600, 1600],
  "ingredient-hydration": ["ingredients", 1200, 1500],
  "ingredient-barrier": ["ingredients", 1200, 1500],
  "ingredient-renewal": ["ingredients", 1200, 1500],
  "routine-daily-essentials": ["products", 2400, 1105],
  "routine-morning": ["products", 1536, 1536],
  "routine-evening": ["products", 1536, 1536],
};
for (const key of [
  "pure-balance-cleanser",
  "cloudburst-serum",
  "barrier-repair-moisturizer",
  "clarity-renewal-serum",
  "daily-veil-spf",
  "overnight-recovery-mask",
]) {
  for (const kind of ["main", "detail", "lifestyle", "texture"]) {
    TARGETS[`${key}-${kind}`] = ["products", 1600, 2000];
  }
}

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const input = args[0] && !args[0].startsWith("--") ? path.resolve(args[0]) : null;
const trim = Number(option("--trim", "0"));
const quality = Number(option("--quality", "82"));
const outRoot = path.resolve(option("--out", path.join(root, "public", "images")));

if (!input || Number.isNaN(trim) || trim < 0 || trim > 20) {
  console.error(
    "Usage: node scripts/prepare-images.mjs <input-folder> [--trim 0-20] [--quality 82] [--out <folder>]",
  );
  process.exit(1);
}

const files = (await readdir(input)).filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f));
const done = new Set();
let problems = 0;

for (const file of files) {
  const name = path.parse(file).name;
  const target = TARGETS[name];
  if (!target) {
    console.log(`skip     ${file}  (name doesn't match any site image)`);
    problems++;
    continue;
  }
  const [folder, width, height] = target;
  const src = path.join(input, file);
  const meta = await sharp(src).metadata();

  const mx = Math.round((meta.width * trim) / 100);
  const my = Math.round((meta.height * trim) / 100);
  const cropW = meta.width - 2 * mx;
  const cropH = meta.height - 2 * my;

  let pipeline = sharp(src);
  if (trim > 0) pipeline = pipeline.extract({ left: mx, top: my, width: cropW, height: cropH });

  const dest = path.join(outRoot, folder, `${name}.webp`);
  await mkdir(path.dirname(dest), { recursive: true });
  await pipeline
    .resize(width, height, { fit: "cover", position: "centre" })
    .webp({ quality, effort: 5 })
    .toFile(dest);

  // After a cover crop the limiting side is whichever is smaller relative to the target.
  const scale = Math.max(width / cropW, height / cropH);
  const note = scale > 1.05 ? `  WARNING: upscaled ${scale.toFixed(2)}x, generate or upscale larger` : "";
  console.log(
    `ok       ${file} (${meta.width}x${meta.height}${trim ? `, trim ${trim}%` : ""}) -> ${folder}/${name}.webp ${width}x${height}${note}`,
  );
  if (note) problems++;
  done.add(name);
}

const missing = Object.keys(TARGETS).filter((n) => !done.has(n));
console.log(`\n${done.size} of ${Object.keys(TARGETS).length} images processed.`);
if (missing.length && done.size) console.log(`Not provided yet: ${missing.length}`);
if (problems) console.log(`${problems} item(s) need attention (see above).`);
