import { Suspense } from "react";
import type { Metadata } from "next";
import { after, connection } from "next/server";
import { OrderPanel } from "@/components/gateway/OrderPanel";
import { PayForm } from "@/components/gateway/PayForm";
import { StatusScreen } from "@/components/gateway/StatusScreen";
import { confirmPaymentToStore } from "@/lib/gateway/confirm";
import { loadPayLink } from "@/lib/gateway/payments";

export const metadata: Metadata = {
  title: "Secure payment",
  description: "Complete your payment securely.",
  robots: { index: false, follow: false },
};

/**
 * The checkout. A store sends the customer here with only a payment reference (/pay?pi=...). Everything
 * shown (the seller, the order and the total) is read back from Stripe, never from the address, and a
 * payment that is already paid shows "already paid" instead of a second card form.
 */
export default function PayPage({ searchParams }: PageProps<"/pay">) {
  return (
    <Suspense fallback={<PayFallback />}>
      <PayContent searchParams={searchParams} />
    </Suspense>
  );
}

async function PayContent({ searchParams }: Pick<PageProps<"/pay">, "searchParams">) {
  const params = await searchParams;
  // Request time only: without this, a prerender pass also runs the code below, where Stripe and the shop ping fail.
  await connection();
  const reference = typeof params.pi === "string" ? params.pi : undefined;
  const link = await loadPayLink(reference);

  switch (link.state) {
    case "incomplete":
      return (
        <StatusScreen
          tone="neutral"
          title="This payment link is incomplete"
          message="Open the payment page from your order, or go back to the store you were paying and start the payment again."
          primary={{ label: "Back to home", href: "/" }}
        />
      );
    case "not-found":
      return (
        <StatusScreen
          tone="neutral"
          title="We can’t find this payment"
          message="The link may be old or mistyped. Go back to the store you were paying and start the payment again. If you were charged, contact the store with your order number."
          primary={{ label: "Back to home", href: "/" }}
        />
      );
    case "invalid":
      return (
        <StatusScreen
          tone="danger"
          title="This payment link isn’t valid"
          message="For your safety this payment can’t be completed from here. Go back to the store and start again."
          primary={{ label: "Back to home", href: "/" }}
        />
      );
    case "paid":
      // Someone reopened a payment that already went through: make sure the store has been told.
      if (reference) after(() => confirmPaymentToStore(reference, "succeeded"));
      return (
        <StatusScreen
          tone="success"
          eyebrow="Already paid"
          title="This order is already paid"
          message={`Nothing more to do here. ${link.storeName} will confirm your order.`}
          primary={{ label: `Return to ${link.storeName}`, href: link.returnUrl }}
        />
      );
    case "processing":
      return (
        <StatusScreen
          tone="processing"
          eyebrow="Payment processing"
          title="Your payment is still processing"
          message={`Your bank is confirming it. You don’t need to pay again: ${link.storeName} will confirm your order as soon as it clears.`}
          primary={{ label: `Return to ${link.storeName}`, href: link.returnUrl }}
        />
      );
    case "canceled":
      return (
        <StatusScreen
          tone="danger"
          eyebrow="Payment canceled"
          title="This payment was canceled"
          message={`It can’t be paid any more. Go back to ${link.storeName} to start a new payment.`}
          primary={{ label: `Return to ${link.storeName}`, href: link.returnUrl }}
        />
      );
    case "ready":
      return (
        <section className="px-[var(--gutter)] pb-3 pt-3">
          <div className="grid gap-3 lg:grid-cols-12 lg:items-start">
            <OrderPanel order={link.order} />
            <div className="rounded-panel bg-mint p-6 sm:p-10 lg:col-span-7 lg:p-14">
              <h2 className="display-sm mb-8">Payment details</h2>
              <PayForm
                amount={link.order.amount}
                currency={link.order.currency}
                storeName={link.order.store.name}
                clientSecret={link.clientSecret}
                paymentIntentId={link.paymentIntentId}
              />
            </div>
          </div>
        </section>
      );
  }
}

function PayFallback() {
  return (
    <section className="px-[var(--gutter)] pb-3 pt-3" aria-busy="true">
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="min-h-[28rem] rounded-panel bg-ink lg:col-span-5" />
        <div className="min-h-[28rem] rounded-panel bg-mint lg:col-span-7" />
      </div>
    </section>
  );
}
