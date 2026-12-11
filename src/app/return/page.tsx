import { Suspense } from "react";
import type { Metadata } from "next";
import { after, connection } from "next/server";
import { StatusScreen } from "@/components/gateway/StatusScreen";
import { confirmPaymentToStore } from "@/lib/gateway/confirm";
import { loadReturn } from "@/lib/gateway/payments";
import { formatCents } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment status",
  robots: { index: false, follow: false },
};

/**
 * Where the customer lands after paying. Stripe sends them here, and this page (not the store) is where
 * the confirmation is shown. A payment that has succeeded is also confirmed to the store from here, after
 * the page is sent (the Stripe webhook does the same), so the store already knows by the time the customer
 * is sent back to it.
 *
 * The state is read from Stripe by payment reference, never from the address, and the way back to the
 * store is rebuilt from the store's registered addresses.
 */
export default function ReturnPage({ searchParams }: PageProps<"/return">) {
  return (
    <Suspense
      fallback={
        <section className="px-[var(--gutter)] pb-3 pt-3" aria-busy="true">
          <div className="min-h-[24rem] rounded-panel bg-mint" />
        </section>
      }
    >
      <ReturnContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ReturnContent({ searchParams }: Pick<PageProps<"/return">, "searchParams">) {
  const params = await searchParams;
  // Request time only: without this, a prerender pass also runs the code below, where Stripe and the shop ping fail.
  await connection();
  const pi = typeof params.pi === "string" ? params.pi : undefined;
  const stripePi = typeof params.payment_intent === "string" ? params.payment_intent : undefined;

  // Stripe appends its own copy of the reference; if the two disagree the address has been tampered with.
  const reference = pi ?? stripePi;
  const outcome = !reference || (stripePi && pi && stripePi !== pi) ? ({ kind: "unknown" } as const) : await loadReturn(reference);

  if (outcome.kind === "unknown") {
    return (
      <StatusScreen
        tone="neutral"
        title="We can’t find this payment"
        message="If you were charged, contact the store with your order number and they will sort it out."
        primary={{ label: "Back to home", href: "/" }}
      />
    );
  }

  const { order, storeUrl, paymentIntentId } = outcome;
  if (outcome.kind === "succeeded") after(() => confirmPaymentToStore(paymentIntentId, "succeeded"));
  const storeName = order.store.name;
  const details = [
    { label: "Paid to", value: storeName },
    ...(order.label ? [{ label: "Order", value: order.label }] : []),
    { label: "Total", value: formatCents(order.amount, order.currency) },
  ];

  if (outcome.kind === "failed") {
    return (
      <StatusScreen
        tone="danger"
        eyebrow="Payment unsuccessful"
        title="That payment didn’t go through"
        message="Your card was not charged. Check your details or try another card or wallet, then try again."
        primary={{ label: "Try again", href: `/pay?pi=${encodeURIComponent(paymentIntentId)}` }}
        secondary={{ label: `Return to ${storeName}`, href: storeUrl }}
      />
    );
  }

  if (outcome.kind === "processing") {
    return (
      <StatusScreen
        tone="processing"
        eyebrow="Payment processing"
        title="Your bank is still confirming"
        message={`This can take a few minutes. You don’t need to pay again: ${storeName} will confirm your order as soon as it clears.`}
        details={details}
        primary={{ label: `Return to ${storeName}`, href: storeUrl }}
      />
    );
  }

  return (
    <StatusScreen
      tone="success"
      eyebrow="Payment confirmed"
      title="Thank you. Your payment is in"
      message={`Your payment went through. We’re taking you back to ${storeName} to finish up.`}
      details={details}
      autoRedirect={{ url: storeUrl, seconds: 8, storeName }}
      primary={{ label: `Return to ${storeName} now`, href: storeUrl }}
    />
  );
}
