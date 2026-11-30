import "server-only";
import type Stripe from "stripe";
import { getStripe } from "./stripe";
import { getStore, isStorePayment, signPing, type Store } from "./store";

/**
 * This site is the one that confirms a payment to the store. It reads the real state from Stripe and tells
 * the store, in a signed message, what happened: the store does not have to chase Stripe, a redirect or a
 * browser. The message is sent from two places, so the store hears about a payment whichever happens first:
 *
 *   - Stripe's webhook (the customer may never come back to a page), and
 *   - this site's own return page (the customer is back, so do not wait for the webhook).
 *
 * Telling the store twice is fine: it records a payment once. If the store is down, the webhook path
 * answers Stripe with an error so Stripe delivers again.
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
}

/** The intent must have been retrieved with `expand: ["latest_charge"]` for the charge fields to be filled. */
export function paymentFacts(intent: Stripe.PaymentIntent): PaymentFacts {
  const charge = intent.latest_charge && typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  return {
    status: intent.status,
    amount: intent.amount,
    currency: intent.currency,
    livemode: intent.livemode,
    chargeId: charge?.id ?? null,
    paidAt: charge?.paid ? new Date(charge.created * 1000).toISOString() : null,
    amountRefunded: charge?.amount_refunded ?? 0,
    metadata: { orderId: intent.metadata?.orderId ?? null, orderNumber: intent.metadata?.orderNumber ?? null },
  };
}

export const retrieveWithCharge = (paymentIntentId: string) =>
  getStripe().paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] });

/**
 * Sends the signed confirmation. Resolves true when the store took it (or there is nothing to send), false
 * when it could not be delivered and should be tried again (network failure or a 5xx from the store).
 */
export async function confirmToStore(store: Store, type: ConfirmationType, intent: Stripe.PaymentIntent): Promise<boolean> {
  const orderId = intent.metadata?.orderId;
  if (!orderId) return true;
  try {
    const body = JSON.stringify({ orderId, paymentIntentId: intent.id, eventType: type, payment: paymentFacts(intent) });
    const res = await fetch(store.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Pure-Gateway-Signature": signPing(store.webhookSecret, body) },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status >= 500) {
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
