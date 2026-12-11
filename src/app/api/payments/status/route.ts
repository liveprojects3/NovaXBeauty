import { paymentFacts, retrieveWithCharge } from "@/lib/gateway/confirm";
import { authenticateStore, isStorePayment } from "@/lib/gateway/store";

/**
 * The store's own check on one of its payments, for when it has not heard from this site (for example the
 * customer came back before the confirmation arrived, or an administrator reconciles an order). It answers
 * from Stripe, never from memory. Only payments opened for the store can be read.
 *
 * Body: { paymentIntentId }
 * Answer: { status, amount, currency, livemode, chargeId, paidAt, amountRefunded, metadata, lastPaymentError? }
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

    const intent = await retrieveWithCharge(id);
    if (!isStorePayment(intent.metadata)) return new Response("Not found", { status: 404 });

    return Response.json(paymentFacts(intent));
  } catch (error: unknown) {
    // A reference Stripe has never heard of is "not found", not a server fault (the store treats the two differently).
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "resource_missing") {
      return new Response("Not found", { status: 404 });
    }
    console.error("gateway payments/status error:", error);
    return new Response("Failed to retrieve payment status", { status: 500 });
  }
}
