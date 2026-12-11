import type Stripe from "stripe";
import { confirmPaymentToStore, type ConfirmationType } from "@/lib/gateway/confirm";
import { getStripe } from "@/lib/gateway/stripe";

/**
 * Stripe's webhook. This is where this site learns that a payment settled even if the customer never comes
 * back to a page, and it is the one that pings the shop (lib/gateway/confirm.ts): it reads the payment again
 * from Stripe (the webhook body is only a prompt) and tells the shop which order to re-check.
 *
 * Events used: payment_intent.succeeded, payment_intent.payment_failed and charge.refunded. Others are acknowledged and ignored.
 * When the shop cannot be reached this answers 503, so Stripe delivers the event again.
 */
export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return new Response("Webhook not configured", { status: 500 });
  }

  const stripe = getStripe();
  const body = await req.text();
  const signature = req.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed.", err instanceof Error ? err.message : err);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    let paymentIntentId: string | undefined;
    let type: ConfirmationType | undefined;

    if (event.type === "payment_intent.succeeded") {
      paymentIntentId = event.data.object.id;
      type = "succeeded";
    } else if (event.type === "payment_intent.payment_failed") {
      paymentIntentId = event.data.object.id;
      type = "failed";
    } else if (event.type === "charge.refunded") {
      // A refund made in the Stripe Dashboard. The charge names its PaymentIntent.
      const charge = event.data.object;
      paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      type = "refunded";
    }

    if (paymentIntentId && type) {
      const delivered = await confirmPaymentToStore(paymentIntentId, type);
      if (!delivered) return new Response("Store unavailable, retry", { status: 503 });
    }

    return new Response("ok", { status: 200 });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return new Response("Webhook handler error", { status: 500 });
  }
}
