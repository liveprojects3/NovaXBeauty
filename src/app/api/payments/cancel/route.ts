import { getStripe } from "@/lib/gateway/stripe";
import { authenticateStore, isStorePayment } from "@/lib/gateway/store";

// Statuses Stripe lets us cancel. Anything past these (processing, succeeded) is money in flight or already
// taken, and must never be cancelled from here.
const CANCELABLE = new Set(["requires_payment_method", "requires_confirmation", "requires_action", "requires_capture"]);

/**
 * Used by the shop when an order needs a replacement payment (say its total changed): the old, still-payable
 * payment is cancelled first, so a stale first attempt can't succeed later and never be recorded. Only
 * payments opened for the shop can be touched.
 *
 * Body: { paymentIntentId }
 * Answer: { canceled, status }. A 409 means the payment has moved on (most likely it was just paid) and has
 * to be looked at through /api/payments/status, not abandoned.
 */
export async function POST(req: Request) {
  const store = authenticateStore(req);
  if (!store) return new Response("Unauthorized", { status: 401 });

  try {
    const body = (await req.json().catch(() => null)) as { paymentIntentId?: unknown } | null;
    const id = body?.paymentIntentId;
    if (typeof id !== "string" || !/^pi_[A-Za-z0-9_]{6,120}$/.test(id)) {
      return new Response("Missing or invalid paymentIntentId", { status: 400 });
    }

    const stripe = getStripe();
    const intent = await stripe.paymentIntents.retrieve(id);
    if (!isStorePayment(intent.metadata)) return new Response("Not found", { status: 404 });

    if (intent.status === "canceled") return Response.json({ canceled: true, status: "canceled" });
    if (!CANCELABLE.has(intent.status)) return Response.json({ canceled: false, status: intent.status }, { status: 409 });

    const canceled = await stripe.paymentIntents.cancel(id, { cancellation_reason: "abandoned" });
    return Response.json({ canceled: canceled.status === "canceled", status: canceled.status });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "resource_missing") {
      return new Response("Not found", { status: 404 });
    }
    console.error("gateway payments/cancel error:", error);
    return new Response("Failed to cancel payment", { status: 500 });
  }
}
