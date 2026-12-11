import { createHash } from "node:crypto";
import type Stripe from "stripe";
import { getStripe } from "@/lib/gateway/stripe";
import { authenticateStore, encodeReturnUrl } from "@/lib/gateway/store";

// Stripe's ceiling for a single USD charge ($999,999.99). Anything above is a bug on the caller's side.
const MAX_AMOUNT_CENTS = 99_999_999;
const MIN_AMOUNT_CENTS = 50;
const ORDER_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Called server-to-server by the shop's WooCommerce plugin after it has created its own pending order. This
 * site then owns the payment: it reads the result from Stripe and pings the shop (see lib/gateway/confirm.ts).
 * The shop is identified by the shared secret, and the amount is trusted because this endpoint is never
 * reachable from a customer's browser (and is useless without the secret).
 *
 * Body: { orderId, orderNumber?, amount, currency: "usd", returnUrl, customerEmail?, description? }
 *   orderId       the shop's own reference for the order (the WooCommerce order id). Stored on the payment and
 *                 sent back in every ping so the shop can find the order again.
 *   orderNumber   what the customer knows the order as. Shown on the payment page only.
 *   amount        the order total in dollars (a decimal number, e.g. 129.95)
 *   returnUrl     where the customer is sent after paying; must be on a registered shop address
 *   customerEmail optional, used for Stripe's receipt
 * Answer: { paymentIntentId, payUrl }. The shop sends the customer to payUrl.
 */
export async function POST(req: Request) {
  const store = authenticateStore(req);
  if (!store) return new Response("Unauthorized", { status: 401 });

  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const { orderNumber, amount, currency, returnUrl, customerEmail, description } = body ?? {};
    // The shop's order id may arrive as a number (WooCommerce ids are integers).
    const rawOrderId = body?.orderId;
    const orderId = typeof rawOrderId === "number" ? String(rawOrderId) : rawOrderId;

    if (typeof orderId !== "string" || !ORDER_ID.test(orderId)) {
      return new Response("Missing or invalid orderId", { status: 400 });
    }
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return new Response("amount must be a positive number", { status: 400 });
    }
    // Dollars to cents without float drift (129.95 * 100 is 12994.999...).
    const amountCents = Math.round(Number((amount * 100).toFixed(6)));
    if (amountCents < MIN_AMOUNT_CENTS) return new Response("Amount too low for card processing (minimum $0.50)", { status: 400 });
    if (amountCents > MAX_AMOUNT_CENTS) return new Response("Amount too high", { status: 400 });
    // This payment page takes US dollars only.
    if (typeof currency !== "string" || currency.toLowerCase() !== "usd") {
      return new Response("Only USD payments are accepted", { status: 400 });
    }

    // Only a position among the registered origins and a path are kept on the Stripe payment, never the
    // store's own web address (see encodeReturnUrl).
    const encodedReturn = encodeReturnUrl(returnUrl, store);
    if (!encodedReturn) return new Response("returnUrl must be on a registered store address", { status: 400 });

    const shownNumber =
      (typeof orderNumber === "string" || typeof orderNumber === "number") && String(orderNumber).trim()
        ? String(orderNumber).trim().slice(0, 40)
        : undefined;

    const params: Stripe.PaymentIntentCreateParams = {
      amount: amountCents,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      description:
        typeof description === "string" && description.trim()
          ? description.trim().slice(0, 200)
          : `Order ${shownNumber ?? orderId}`,
      ...(typeof customerEmail === "string" && customerEmail.includes("@") ? { receipt_email: customerEmail.trim() } : {}),
      metadata: {
        orderId,
        ...(shownNumber ? { orderNumber: shownNumber } : {}),
        ...encodedReturn,
      },
    };

    // A retried call with identical details replays the same PaymentIntent. The key covers every
    // parameter, so the same order arriving with a different amount or return address gets its own
    // PaymentIntent rather than a Stripe idempotency conflict (the store rejects that mismatch).
    const fingerprint = createHash("sha256").update(JSON.stringify(params)).digest("hex").slice(0, 16);
    let key = `gateway-create-${store.id}-${orderId}-${amountCents}-usd-${fingerprint}`;
    const stripe = getStripe();
    let paymentIntent = await stripe.paymentIntents.create(params, { idempotencyKey: key });

    // A replay can hand back an earlier PaymentIntent that has since been canceled, and a canceled one can
    // never be paid. Stripe replays the response saved when the key was first used, so the live status is
    // read before deciding; a canceled one is replaced under a new key.
    for (let attempt = 0; attempt < 5; attempt++) {
      const live = await stripe.paymentIntents.retrieve(paymentIntent.id);
      if (live.status !== "canceled") break;
      key = `${key}-after-${paymentIntent.id}`;
      paymentIntent = await stripe.paymentIntents.create(params, { idempotencyKey: key });
    }

    const origin = new URL(req.url).origin;
    return Response.json({
      paymentIntentId: paymentIntent.id,
      payUrl: `${process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || origin}/pay?pi=${encodeURIComponent(paymentIntent.id)}`,
    });
  } catch (error: unknown) {
    console.error("gateway payments/create error:", error);
    return new Response("Failed to create payment", { status: 500 });
  }
}
