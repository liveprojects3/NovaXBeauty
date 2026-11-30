"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { ShippingProgress } from "@/components/cart/ShippingProgress";
import { Button, ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { formatMoney } from "@/lib/utils";

/** Order summary with a clearly labelled demo checkout. */
export function CartSummary() {
  const {
    count,
    subtotal,
    shipping,
    total,
    remainingForFreeShipping,
    qualifiesForFreeShipping,
  } = useCart();
  const [showDemo, setShowDemo] = useState(false);

  return (
    <aside
      aria-labelledby="summary-heading"
      className="rounded-card bg-mint p-6 sm:p-8"
    >
      <h2 id="summary-heading" className="display-sm">
        Order summary
      </h2>

      <ShippingProgress
        className="mt-6 border-b hairline pb-6"
        subtotal={subtotal}
        remaining={remainingForFreeShipping}
        qualifies={qualifiesForFreeShipping}
      />

      <dl className="mt-6 space-y-3.5 text-base">
        <div className="flex justify-between">
          <dt className="text-slate">
            Subtotal ({count} {count === 1 ? "item" : "items"})
          </dt>
          <dd className="font-bold tabular-nums">{formatMoney(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate">Estimated shipping</dt>
          <dd className="font-bold tabular-nums">
            {shipping === 0 ? "Free" : formatMoney(shipping)}
          </dd>
        </div>
        <div className="flex justify-between border-t hairline pt-4 text-lg">
          <dt className="font-bold">Estimated total</dt>
          <dd className="font-bold tabular-nums">{formatMoney(total)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-sm leading-relaxed text-slate">
        {siteConfig.shipping.region} shipping estimate. Taxes and final shipping are
        calculated at checkout.
      </p>

      <div className="mt-7 grid gap-3">
        <Button
          size="lg"
          fullWidth
          onClick={() => setShowDemo(true)}
          aria-expanded={showDemo}
          aria-controls="demo-checkout-note"
        >
          Proceed to checkout
        </Button>
        <ButtonLink href="/shop" variant="secondary" size="lg" fullWidth>
          Continue shopping
        </ButtonLink>
      </div>

      {showDemo && (
        <div
          id="demo-checkout-note"
          role="status"
          className="mt-6 flex gap-3 rounded-card border border-ink/25 bg-ink/[0.05] p-4 text-sm leading-relaxed"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          <div>
            <p className="font-bold">Demo checkout</p>
            <p className="mt-1 text-slate">
              This is a demonstration storefront. No payment is processed, no order is
              placed and nothing will be shipped. Your bag stays saved in this browser.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
