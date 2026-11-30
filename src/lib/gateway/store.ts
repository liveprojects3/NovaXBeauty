import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * The one business whose orders are paid on this site's payment page: PURE.
 *
 * Only payments opened through /api/payments/create (which writes the order reference and the return
 * position, see isStorePayment) are ever shown, read or confirmed here, so this page can not be used to
 * take money for anyone else. The store is described by environment variables (see .env.example):
 *
 *   PURE_STORE_NAME                   shown to customers on the payment page. It must be the real seller.
 *   PURE_STORE_URL                    where customers are returned, and the base of payment confirmations
 *   PURE_STORE_ALT_URLS               other addresses of the same store customers may return to (optional)
 *   PURE_STORE_SUPPORT_EMAIL          shown on the payment page (optional)
 *   PURE_STORE_STATEMENT_DESCRIPTOR   shown on the payment page (optional). Display only: what appears on
 *                                     a card statement is set in the Stripe Dashboard and must match it.
 *   PURE_STORE_WEBHOOK_URL            where signed payment confirmations go (default {store}/api/checkout?native=pure-gateway-webhook)
 *   PURE_GATEWAY_API_SECRET           store -> this site, Bearer token. SAME value in the store's environment.
 *   PURE_GATEWAY_WEBHOOK_SECRET       this site -> store, signs the payment confirmations. SAME value in the store's environment.
 */
export interface Store {
  id: string;
  name: string;
  origin: string;
  altOrigins: string[];
  apiSecret: string;
  webhookSecret: string;
  statementDescriptor?: string;
  supportEmail?: string;
  webhookUrl: string;
}

/** Internal name of the one store (used in idempotency keys). It is not stored on the Stripe payment. */
const STORE_ID = "pure";

const text = (name: string) => process.env[name]?.trim() || undefined;
const isHttpUrl = (value: string | undefined): value is string => !!value && /^https?:\/\//.test(value);

/** The store, or null (with the reason logged) when the environment does not describe a valid one. */
export function getStore(): Store | null {
  const name = text("PURE_STORE_NAME");
  const url = text("PURE_STORE_URL");
  const apiSecret = text("PURE_GATEWAY_API_SECRET");
  const webhookSecret = text("PURE_GATEWAY_WEBHOOK_SECRET");

  const problems: string[] = [];
  if (!name) problems.push("PURE_STORE_NAME is empty");
  if (!isHttpUrl(url)) problems.push("PURE_STORE_URL must start with http:// or https://");
  if (!apiSecret || apiSecret.length < 32) problems.push("PURE_GATEWAY_API_SECRET must be at least 32 characters");
  if (!webhookSecret || webhookSecret.length < 32) problems.push("PURE_GATEWAY_WEBHOOK_SECRET must be at least 32 characters");
  if (problems.length > 0 || !name || !url || !apiSecret || !webhookSecret) {
    console.error(`Payment gateway store is not configured: ${problems.join("; ")}`);
    return null;
  }

  try {
    const origin = new URL(url).origin;
    const altOrigins = (text("PURE_STORE_ALT_URLS") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(isHttpUrl)
      .map((s) => new URL(s).origin);
    return {
      id: STORE_ID,
      name,
      origin,
      altOrigins,
      apiSecret,
      webhookSecret,
      statementDescriptor: text("PURE_STORE_STATEMENT_DESCRIPTOR"),
      supportEmail: text("PURE_STORE_SUPPORT_EMAIL"),
      webhookUrl: text("PURE_STORE_WEBHOOK_URL") || `${origin}/api/checkout?native=pure-gateway-webhook`,
    };
  } catch {
    console.error("Payment gateway store is not configured: PURE_STORE_URL / PURE_STORE_ALT_URLS are not valid addresses");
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

/** Header value that lets the store check a message really came from this site: `t=<unix>,v1=<hmac>`. */
export function signPing(secret: string, body: string, nowMs = Date.now()): string {
  const t = Math.floor(nowMs / 1000);
  const v1 = createHmac("sha256", secret).update(`${t}.`).update(body).digest("hex");
  return `t=${t},v1=${v1}`;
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
