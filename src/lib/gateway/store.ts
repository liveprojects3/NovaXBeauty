import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/**
 * The one WooCommerce shop whose orders are paid on this site's payment page.
 *
 * Only payments opened through /api/payments/create (which writes the order reference and the return
 * position, see isStorePayment) are ever shown, read, cancelled or confirmed here, so this page can not be
 * used to take money for anyone else. The shop is described by environment variables (see .env.example):
 *
 *   STORE_NAME                   shown to customers on the payment page. It must be the real seller.
 *   STORE_URL                    where customers are returned (the shop's address)
 *   STORE_ALT_URLS               other addresses of the same shop customers may return to (optional)
 *   STORE_SUPPORT_EMAIL          shown on the payment page (optional)
 *   STORE_STATEMENT_DESCRIPTOR   shown on the payment page (optional). Display only: what appears on a card
 *                                statement is set in the Stripe Dashboard and must match it.
 *   STORE_WEBHOOK_URL            where payment pings go (default {STORE_URL}/wp-json/hosted-card/v1/webhook)
 *   GATEWAY_API_SECRET           ONE shared secret, used both ways: the shop proves itself to this site with it
 *                                (Bearer token on /api/payments/*) and this site proves itself to the shop with
 *                                it (the ping). The SAME value goes in the WooCommerce plugin's settings.
 */
export interface Store {
  id: string;
  name: string;
  origin: string;
  altOrigins: string[];
  apiSecret: string;
  statementDescriptor?: string;
  supportEmail?: string;
  webhookUrl: string;
}

/** Internal name of the one store (used in idempotency keys). It is not stored on the Stripe payment. */
const STORE_ID = "shop";

const text = (name: string) => process.env[name]?.trim() || undefined;
const isHttpUrl = (value: string | undefined): value is string => !!value && /^https?:\/\//.test(value);

/** The store, or null (with the reason logged) when the environment does not describe a valid one. */
export function getStore(): Store | null {
  const name = text("STORE_NAME");
  const url = text("STORE_URL");
  const apiSecret = text("GATEWAY_API_SECRET");

  const problems: string[] = [];
  if (!name) problems.push("STORE_NAME is empty");
  if (!isHttpUrl(url)) problems.push("STORE_URL must start with http:// or https://");
  if (!apiSecret || apiSecret.length < 32) problems.push("GATEWAY_API_SECRET must be at least 32 characters");
  if (problems.length > 0 || !name || !url || !apiSecret) {
    console.error(`Payment gateway store is not configured: ${problems.join("; ")}`);
    return null;
  }

  try {
    const origin = new URL(url).origin;
    const altOrigins = (text("STORE_ALT_URLS") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(isHttpUrl)
      .map((s) => new URL(s).origin);
    const webhookUrl = text("STORE_WEBHOOK_URL") || `${origin}/wp-json/hosted-card/v1/webhook`;
    if (!isHttpUrl(webhookUrl)) throw new Error("bad webhook url");
    return {
      id: STORE_ID,
      name,
      origin,
      altOrigins,
      apiSecret,
      statementDescriptor: text("STORE_STATEMENT_DESCRIPTOR"),
      supportEmail: text("STORE_SUPPORT_EMAIL"),
      webhookUrl,
    };
  } catch {
    console.error("Payment gateway store is not configured: STORE_URL / STORE_ALT_URLS / STORE_WEBHOOK_URL are not valid addresses");
    return null;
  }
}

/**
 * Whether a Stripe payment was opened by /api/payments/create for the store: it carries the store's order
 * reference and the return position that endpoint writes. Anything else in the Stripe account is ignored.
 */
export function isStorePayment(metadata: Record<string, string> | null | undefined): boolean {
  return (
    !!metadata &&
    typeof metadata.orderId === "string" &&
    metadata.orderId !== "" &&
    typeof metadata.returnOrigin === "string" &&
    typeof metadata.returnPath === "string"
  );
}

const digest = (value: string) => createHash("sha256").update(value).digest();

/** The caller is identified by the shared secret, compared in constant time. */
export function authenticateStore(req: Request): Store | null {
  const store = getStore();
  if (!store) return null;
  const supplied = digest(req.headers.get("authorization") ?? "");
  const expected = digest(`Bearer ${store.apiSecret}`);
  return timingSafeEqual(supplied, expected) ? store : null;
}

function isReturnUrlAllowed(url: string, store: Store): boolean {
  try {
    const origin = new URL(url).origin;
    return origin === store.origin || store.altOrigins.includes(origin);
  } catch {
    return false;
  }
}

/** Every address customers may be sent back to, primary first. A payment stores a position in this list. */
function storeOrigins(store: Store): string[] {
  return [store.origin, ...store.altOrigins];
}

/**
 * Splits an allowed return address into what is stored on the Stripe payment: which registered origin
 * it is on (a position, not an address) and the path. Null when the address is not allowed, so a
 * customer can only ever be sent back to a registered store (no open redirect).
 */
export function encodeReturnUrl(url: unknown, store: Store): { returnOrigin: string; returnPath: string } | null {
  if (typeof url !== "string" || !isReturnUrlAllowed(url, store)) return null;
  const parsed = new URL(url);
  const index = storeOrigins(store).indexOf(parsed.origin);
  if (index < 0) return null;
  return { returnOrigin: String(index), returnPath: parsed.pathname + parsed.search };
}

/** Rebuilds the full return address from what encodeReturnUrl stored, using only registered origins. */
export function decodeReturnUrl(metadata: Record<string, string> | null | undefined, store: Store): string | null {
  if (!metadata || metadata.returnOrigin === undefined) return null;
  const origin = storeOrigins(store)[Number(metadata.returnOrigin)];
  const path = metadata.returnPath;
  if (!origin || typeof path !== "string") return null;
  // A path must stay a path: "//host" and "/\host" are how a redirect escapes to another site.
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return null;
  try {
    const rebuilt = new URL(path, origin);
    return rebuilt.origin === origin ? rebuilt.toString() : null;
  } catch {
    return null;
  }
}

/** What the browser is allowed to know about the store. */
export function publicStore(store: Store) {
  return {
    name: store.name,
    url: store.origin,
    supportEmail: store.supportEmail ?? null,
    statementDescriptor: store.statementDescriptor ?? null,
  };
}
