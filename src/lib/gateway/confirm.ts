import "server-only";
import type Stripe from "stripe";
import { getStripe } from "./stripe";
import { getStore, isStorePayment, type Store } from "./store";

/**
 * This site is the one that tells the shop a payment happened. It sends a small "check this order" ping to
 * the shop's plugin, from two places, so the shop hears about a payment whichever happens first:
 *
 *   - Stripe's webhook (the customer may never come back to a page), and
 *   - this site's own return page (the customer is back, so do not wait for the webhook).
 *
 * The ping only NAMES the order and the event. It is never the verdict: the shop asks /api/payments/status,
 * which reads Stripe, before it marks anything paid. Telling the shop twice is fine, it records a payment
 * once. If the shop is down, the webhook path answers Stripe with an error so Stripe delivers again.
 */
export type ConfirmationType = "succeeded" | "failed" | "refunded";

/** What Stripe says about a payment right now. The same shape is returned by /api/payments/status. */
export interface PaymentFacts {
  status: Stripe.PaymentIntent.Status;
  amount: number;
  currency: string;
  livemode: boolean;
  chargeId: string | null;
  paidAt: string | null;
  amountRefunded: number;
  metadata: { orderId: string | null; orderNumber: string | null };
  lastPaymentError?: { code: string | null; declineCode: string | null; message: string | null };
}

/** The intent must have been retrieved with `expand: ["latest_charge"]` for the charge fields to be filled. */
export function paymentFacts(intent: Stripe.PaymentIntent): PaymentFacts {
  const charge = intent.latest_charge && typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const lastError = intent.last_payment_error;
  return {
    status: intent.status,
    amount: intent.amount,
    currency: intent.currency,
    livemode: intent.livemode,
    chargeId: charge?.id ?? null,
    paidAt: charge?.paid ? new Date(charge.created * 1000).toISOString() : null,
    amountRefunded: charge?.amount_refunded ?? 0,
    metadata: { orderId: intent.metadata?.orderId ?? null, orderNumber: intent.metadata?.orderNumber ?? null },
    ...(lastError
      ? { lastPaymentError: { code: lastError.code ?? null, declineCode: lastError.decline_code ?? null, message: lastError.message ?? null } }
      : {}),
  };
}

export const retrieveWithCharge = (paymentIntentId: string) =>
  getStripe().paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] });

/**
 * Statuses where the shop is worth trying again: it was unreachable, mid-deploy or briefly misconfigured.
 * Anything else (a 2xx, or a 4xx that retrying cannot fix) is final.
 */
const RETRYABLE = new Set([401, 403, 404, 408, 425, 429]);

/**
 * Sends the ping. Resolves true when the shop took it (or there is nothing to send), false when it could not
 * be delivered and should be tried again (network failure, a 5xx, or a status that usually means a hiccup).
 */
export async function confirmToStore(store: Store, type: ConfirmationType, intent: Stripe.PaymentIntent): Promise<boolean> {
  const orderId = intent.metadata?.orderId;
  if (!orderId) return true;
  try {
    const res = await fetch(store.webhookUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${store.apiSecret}`,
        // Some hosts strip the Authorization header before PHP sees it; this carries the same secret.
        "X-Payment-Gateway-Secret": store.apiSecret,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ orderId, eventType: type }),
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status >= 500 || RETRYABLE.has(res.status)) {
      console.error(`${store.name} answered ${res.status} for ${orderId} (${type}); will be retried`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Failed to confirm ${orderId} to ${store.name}:`, err);
    return false;
  }
}

/**
 * Looks the payment up in Stripe and confirms it to the store. Without a type, only a payment that has
 * succeeded is confirmed (that is what the return page knows). Payments this site did not open for the
 * store are none of its business and are skipped.
 */
export async function confirmPaymentToStore(paymentIntentId: string, type?: ConfirmationType): Promise<boolean> {
  const store = getStore();
  if (!store) return false;
  let intent: Stripe.PaymentIntent;
  try {
    intent = await retrieveWithCharge(paymentIntentId);
  } catch (err) {
    // A payment this Stripe account has no record of is not the store's: for example the made-up payment in the
    // sample event Stripe's "Send test event" button sends. Acknowledge it so Stripe does not keep retrying.
    if (typeof err === "object" && err !== null && (err as { code?: string }).code === "resource_missing") return true;
    console.error(`Could not read payment ${paymentIntentId} from Stripe:`, err);
    return false;
  }
  if (!isStorePayment(intent.metadata)) return true;
  const resolved = type ?? (intent.status === "succeeded" ? "succeeded" : null);
  return resolved ? confirmToStore(store, resolved, intent) : true;
}
