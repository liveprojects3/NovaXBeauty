import { siteConfig } from "@/config/site";
import { getProductBySlug, type Product } from "@/data/products";
import { clamp } from "@/lib/utils";
import { createLocalStore } from "@/lib/local-store";

export interface CartLine {
  slug: string;
  quantity: number;
}

export interface DetailedCartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

const MAX = siteConfig.maxQuantityPerLine;
const EMPTY: CartLine[] = [];

/** Coerce stored data into a clean, valid list of cart lines. */
function parseCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return EMPTY;
  const seen = new Set<string>();
  const lines: CartLine[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const { slug, quantity } = entry as Partial<CartLine>;
    if (typeof slug !== "string" || seen.has(slug)) continue;
    if (!getProductBySlug(slug)) continue;
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) continue;
    seen.add(slug);
    lines.push({ slug, quantity: clamp(Math.floor(qty), 1, MAX) });
  }
  return lines;
}

export const cartStore = createLocalStore<CartLine[]>("gps.cart.v1", EMPTY, parseCart);

export function addToCart(slug: string, quantity = 1) {
  if (!getProductBySlug(slug)) return;
  const qty = clamp(Math.floor(quantity) || 1, 1, MAX);
  const current = cartStore.get();
  const existing = current.find((l) => l.slug === slug);

  if (existing) {
    cartStore.set(
      current.map((l) =>
        l.slug === slug ? { ...l, quantity: clamp(l.quantity + qty, 1, MAX) } : l,
      ),
    );
  } else {
    cartStore.set([...current, { slug, quantity: qty }]);
  }
}

export function setCartQuantity(slug: string, quantity: number) {
  const current = cartStore.get();
  if (!current.some((l) => l.slug === slug)) return;
  if (!Number.isFinite(quantity) || quantity < 1) {
    removeFromCart(slug);
    return;
  }
  const qty = clamp(Math.floor(quantity), 1, MAX);
  cartStore.set(current.map((l) => (l.slug === slug ? { ...l, quantity: qty } : l)));
}

export function removeFromCart(slug: string) {
  cartStore.set(cartStore.get().filter((l) => l.slug !== slug));
}

export function clearCart() {
  cartStore.set(EMPTY);
}

export function detailLines(lines: CartLine[]): DetailedCartLine[] {
  const detailed: DetailedCartLine[] = [];
  for (const line of lines) {
    const product = getProductBySlug(line.slug);
    if (!product) continue;
    detailed.push({
      product,
      quantity: line.quantity,
      lineTotal: product.price * line.quantity,
    });
  }
  return detailed;
}

export interface CartTotals {
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  /** Amount still needed to reach free shipping (0 when already free or empty). */
  remainingForFreeShipping: number;
  qualifiesForFreeShipping: boolean;
}

export function computeTotals(lines: DetailedCartLine[]): CartTotals {
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const { freeThreshold, flatRate } = siteConfig.shipping;

  const qualifies = subtotal >= freeThreshold;
  const shipping = count === 0 || qualifies ? 0 : flatRate;

  return {
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    remainingForFreeShipping: count === 0 || qualifies ? 0 : freeThreshold - subtotal,
    qualifiesForFreeShipping: count > 0 && qualifies,
  };
}

/* Recently viewed ---------------------------------------------------------- */

const RECENT_MAX = 8;
const EMPTY_RECENT: string[] = [];

function parseRecent(value: unknown): string[] {
  if (!Array.isArray(value)) return EMPTY_RECENT;
  return value
    .filter((v): v is string => typeof v === "string" && Boolean(getProductBySlug(v)))
    .slice(0, RECENT_MAX);
}

export const recentStore = createLocalStore<string[]>(
  "gps.recent.v1",
  EMPTY_RECENT,
  parseRecent,
);

export function recordRecentlyViewed(slug: string) {
  const current = recentStore.get();
  if (current[0] === slug) return;
  recentStore.set([slug, ...current.filter((s) => s !== slug)].slice(0, RECENT_MAX));
}
