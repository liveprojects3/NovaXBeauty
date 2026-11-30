import { Lock } from "lucide-react";
import { formatCents } from "@/lib/utils";
import type { PayOrder } from "@/lib/gateway/payments";

/**
 * The order summary shown before any card detail is entered. It always names the real seller, the
 * order and the amount, and says plainly that this page is operated by NovaXBeauty on the seller's behalf.
 */
export function OrderPanel({ order }: { order: PayOrder }) {
  const { store } = order;
  return (
    <aside
      aria-labelledby="pay-heading"
      className="on-dark rounded-panel bg-ink p-8 text-canvas sm:p-10 lg:sticky lg:top-[calc(var(--header-h)+0.5rem)] lg:col-span-5"
    >
      <p className="eyebrow flex items-center gap-2 text-teal">
        <Lock aria-hidden className="size-3.5" strokeWidth={2.25} />
        Secure payment
      </p>
      <h1 id="pay-heading" className="display-md mt-6">
        Pay {store.name}
      </h1>

      <p className="mt-10 text-sm font-bold uppercase tracking-[0.12em] text-canvas/60">Total due</p>
      <p className="display-lg mt-2 tabular-nums">{formatCents(order.amount, order.currency)}</p>

      <dl className="mt-10 divide-y divide-canvas/15 border-y border-canvas/15 text-base">
        {order.label && (
          <div className="flex items-baseline justify-between gap-6 py-4">
            <dt className="text-canvas/65">Order</dt>
            <dd className="text-right font-bold">{order.label}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-6 py-4">
          <dt className="text-canvas/65">Seller</dt>
          <dd className="text-right font-bold">
            <a href={store.url} className="underline decoration-teal decoration-2 underline-offset-4 hover:text-teal">
              {store.name}
            </a>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-6 py-4">
          <dt className="text-canvas/65">Card processing</dt>
          <dd className="text-right font-bold">Stripe</dd>
        </div>
        {store.statementDescriptor && (
          <div className="flex items-baseline justify-between gap-6 py-4">
            <dt className="text-canvas/65">Appears on statement as</dt>
            <dd className="text-right font-bold">{store.statementDescriptor}</dd>
          </div>
        )}
      </dl>

      <p className="mt-8 text-sm leading-relaxed text-canvas/70">
        This secure payment page is operated by NovaXBeauty to collect payment for {store.name} orders. You are
        paying for your {store.name} order, and {store.name}&rsquo;s terms, shipping and refund policies apply to it.
        {store.supportEmail && (
          <>
            {" "}
            Questions about this order:{" "}
            <a
              href={`mailto:${store.supportEmail}`}
              className="font-bold text-canvas underline decoration-teal decoration-2 underline-offset-4"
            >
              {store.supportEmail}
            </a>
            .
          </>
        )}
      </p>
    </aside>
  );
}
