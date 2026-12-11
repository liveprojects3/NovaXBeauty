import { authenticateStore } from "@/lib/gateway/store";

/**
 * Lets the shop's admin screen confirm the secret is right and see which Stripe mode this site is running in
 * (test or live) before taking a payment. Reads configuration only; it never calls Stripe.
 */
export async function POST(req: Request) {
  const store = authenticateStore(req);
  if (!store) return Response.json({ error: "Unauthorized" }, { status: 401 });

  return Response.json({
    ok: true,
    stripeConfigured: !!process.env.STRIPE_SECRET_KEY && !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    livemode: /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? ""),
    webhookConfigured: !!process.env.STRIPE_WEBHOOK_SECRET,
    merchantWebhookConfigured: !!store.webhookUrl,
    currencies: ["usd"],
  });
}
