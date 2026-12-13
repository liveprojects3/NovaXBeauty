"use client";

import { useState, type FormEvent } from "react";
import { loadStripe, type Appearance } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatCents } from "@/lib/utils";

/**
 * The live payment form. The card fields are Stripe's own Payment Element, served from Stripe in a
 * secure frame, so the card number never passes through this app. It also offers Apple Pay and Google
 * Pay where the device and the Stripe account support them.
 */
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const appearance: Appearance = {
  theme: "flat",
  variables: {
    colorPrimary: "#111827",
    colorBackground: "#ffffff",
    colorText: "#111827",
    colorTextSecondary: "#616975",
    colorDanger: "#b91c1c",
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    fontSizeBase: "15px",
    spacingUnit: "4px",
    borderRadius: "2px",
  },
  rules: {
    ".Input": { border: "1px solid #cbd0d5", boxShadow: "none", padding: "12px 14px" },
    ".Input:hover": { border: "1px solid #616975" },
    ".Input:focus": { border: "1px solid #111827", boxShadow: "0 0 0 1px #111827" },
    ".Label": { fontWeight: "700", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#4b5563" },
    ".Tab": { border: "1px solid #e5e7eb", boxShadow: "none" },
    ".Tab--selected": { border: "1px solid #111827", backgroundColor: "#ecfdf5", boxShadow: "none", color: "#111827" },
    ".Error": { fontSize: "13px" },
  },
};

const fonts = [{ cssSrc: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" }];

interface PayFormProps {
  amount: number;
  currency: string;
  storeName: string;
  clientSecret: string;
  paymentIntentId: string;
}

export function PayForm(props: PayFormProps) {
  if (!stripePromise) {
    return (
      <p role="alert" className="rounded-card border-2 border-ink px-4 py-3 text-base font-bold">
        Card payments are not available right now. Please try again shortly, or contact support.
      </p>
    );
  }
  return (
    <Elements stripe={stripePromise} options={{ clientSecret: props.clientSecret, appearance, fonts }}>
      <Inner {...props} />
    </Elements>
  );
}

function Inner({ amount, currency, storeName, paymentIntentId }: PayFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [ready, setReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements || processing) return;

    setProcessing(true);
    setError(null);

    // Checks the fields and collects them before confirming.
    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message || "Please check your payment details.");
      setProcessing(false);
      return;
    }

    // Stripe sends the customer to /return once the payment is confirmed; that page shows the confirmation
    // and then sends them back to the store. This only resolves here when something went wrong, e.g. a
    // declined card.
    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/return?pi=${encodeURIComponent(paymentIntentId)}` },
    });

    if (confirmError) {
      setError(confirmError.message || "Something went wrong. Please try again.");
      setProcessing(false);
    }
  }

  return (
    <form onSubmit={onSubmit} aria-label="Payment details" className="flex flex-col gap-6">
      <PaymentElement
        options={{
          layout: "tabs",
          paymentMethodOrder: ["card", "apple_pay", "cashapp"],
        }}
        onReady={() => setReady(true)}
      />

      {error && (
        <p role="alert" className="border border-[#b91c1c] bg-[#fef2f2] px-4 py-3 text-sm font-semibold text-[#b91c1c]">
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!stripe || !elements || !ready || processing}
        className="!rounded-none !bg-[#111827] !text-white hover:!bg-[#1f2937]"
      >
        <Lock aria-hidden className="size-4 text-[#10b981]" strokeWidth={2.25} />
        {processing ? "Processing…" : `Pay ${formatCents(amount, currency)}`}
      </Button>

      <p className="text-center text-sm leading-relaxed text-[#616975]">
        You are paying <span className="font-bold text-[#111827]">{storeName}</span>. Card details are entered in Stripe&rsquo;s
        secure form and never touch our servers.
      </p>
    </form>
  );
}
