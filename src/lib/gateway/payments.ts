import "server-only";
import type Stripe from "stripe";
import { getStripe, stripeConfigured } from "./stripe";
import { decodeReturnUrl, getStore, isStorePayment, publicStore, type Store } from "./store";

/**
 * Turns a real Stripe PaymentIntent into what the pay page and the return page render.
 *
 * Who is being paid, how much, and where the customer goes afterwards all come from the PaymentIntent
 * that the store created through /api/payments/create. Nothing is read from the page address beyond
 * the payment reference itself.
 */
export interface PayOrder {
  reference: string;
  /** What the customer knows the order as. */
  label: string;
  /** Amount in minor units (cents). */
  amount: number;
  currency: string;
  store: ReturnType<typeof publicStore>;
  /** Where the customer goes back to the store. */
  returnUrl: string;
}

export type PayLink =
  | { state: "incomplete" | "not-found" | "invalid" }
  | { state: "paid" | "processing" | "canceled"; returnUrl: string; storeName: string }
  | { state: "ready"; order: PayOrder; clientSecret: string; paymentIntentId: string };

async function retrieve(paymentIntentId: string): Promise<Stripe.PaymentIntent | null> {
  try {
    return await getStripe().paymentIntents.retrieve(paymentIntentId);
  } catch {
    return null;
  }
}

/** What the customer knows the order as (the store's own order number); empty when the store sent none. */
function orderLabel(metadata: Stripe.Metadata | null | undefined): string {
  const value = metadata?.orderNumber || "";
  return /^\d+$/.test(value) ? `#${value}` : value;
}

function toOrder(intent: Stripe.PaymentIntent, store: Store, returnUrl: string): PayOrder {
  return {
    reference: intent.id,
    label: orderLabel(intent.metadata),
    amount: intent.amount,
    currency: intent.currency,
    store: publicStore(store),
    returnUrl,
  };
}

/** Where the store's page is told the outcome. The Stripe client secret is NOT passed on. */
export function storeReturnUrl(returnUrl: string, intent: Stripe.PaymentIntent): string {
  const url = new URL(returnUrl);
  url.searchParams.set("payment_intent", intent.id);
  url.searchParams.set(
    "redirect_status",
    intent.status === "succeeded"
      ? "succeeded"
      : intent.status === "processing" || intent.status === "requires_capture"
        ? "processing"
        : "failed",
  );
  return url.toString();
}

/* /pay ------------------------------------------------------------------------------------------ */

export async function loadPayLink(paymentIntentId: string | undefined): Promise<PayLink> {
  if (!paymentIntentId) return { state: "incomplete" };
  if (!stripeConfigured()) {
    console.error("Stripe is not configured: STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY are both required");
    return { state: "not-found" };
  }

  const intent = await retrieve(paymentIntentId);
  if (!intent) return { state: "not-found" };

  const store = isStorePayment(intent.metadata) ? getStore() : null;
  const returnUrl = store ? decodeReturnUrl(intent.metadata, store) : null;
  if (!store || !returnUrl) return { state: "invalid" };

  const back = storeReturnUrl(returnUrl, intent);
  if (intent.status === "succeeded") return { state: "paid", returnUrl: back, storeName: store.name };
  if (intent.status === "processing" || intent.status === "requires_capture") {
    return { state: "processing", returnUrl: back, storeName: store.name };
  }
  if (intent.status === "canceled" || !intent.client_secret) {
    return { state: "canceled", returnUrl: back, storeName: store.name };
  }

  return {
    state: "ready",
    order: toOrder(intent, store, back),
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
  };
}

/* /return --------------------------------------------------------------------------------------- */

export type ReturnOutcome =
  | { kind: "succeeded" | "processing" | "failed"; order: PayOrder; storeUrl: string; paymentIntentId: string }
  | { kind: "unknown" };

/**
 * What the customer sees after Stripe sends them back: the real, current state of the payment, read from
 * Stripe, never from the address. The way back to the store is rebuilt from the registered addresses.
 */
export async function loadReturn(paymentIntentId: string | undefined): Promise<ReturnOutcome> {
  if (!paymentIntentId || !stripeConfigured()) return { kind: "unknown" };
  const intent = await retrieve(paymentIntentId);
  if (!intent) return { kind: "unknown" };

  const store = isStorePayment(intent.metadata) ? getStore() : null;
  const returnUrl = store ? decodeReturnUrl(intent.metadata, store) : null;
  if (!store || !returnUrl) return { kind: "unknown" };

  const kind =
    intent.status === "succeeded"
      ? "succeeded"
      : intent.status === "processing" || intent.status === "requires_capture"
        ? "processing"
        : "failed";
  const storeUrl = storeReturnUrl(returnUrl, intent);
  return { kind, order: toOrder(intent, store, storeUrl), storeUrl, paymentIntentId: intent.id };
}
