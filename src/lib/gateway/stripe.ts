import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/**
 * Created on first use so a missing key fails the request that needs it, not the build. Server only.
 *
 * STRIPE_API_BASE_URL exists for automated tests only (a local fake Stripe server). It is honoured
 * for test keys (sk_test_) and ignored for live keys, so a live key can never be redirected.
 */
export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    const base = process.env.STRIPE_API_BASE_URL;
    if (base && key.startsWith("sk_test_")) {
      const url = new URL(base);
      client = new Stripe(key, {
        host: url.hostname,
        port: url.port,
        protocol: url.protocol.replace(":", "") as "http" | "https",
        maxNetworkRetries: 0,
      });
    } else {
      client = new Stripe(key);
    }
  }
  return client;
}

export function stripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY && !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
}
