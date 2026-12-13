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
      className="on-dark border border-[#1f2937] bg-[#111827] p-8 text-white sm:p-10 lg:sticky lg:top-8 lg:col-span-5"
    >
      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[#10b981]">
        <Lock aria-hidden className="size-3.5" strokeWidth={2.25} />
        Secure payment
      </p>
      <h1 id="pay-heading" className="mt-5 text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl">
        Pay {store.name}
      </h1>

      <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.13em] text-white/55">Total due</p>
      <p className="mt-2 text-4xl font-extrabold tracking-[-0.03em] tabular-nums text-white sm:text-5xl">
        {formatCents(order.amount, order.currency)}
      </p>

      <dl className="mt-10 divide-y divide-white/15 border-y border-white/15 text-sm sm:text-base">
        {order.label && (
          <div className="flex items-baseline justify-between gap-6 py-4">
            <dt className="text-white/60">Order</dt>
            <dd className="text-right font-bold text-white">{order.label}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-6 py-4">
          <dt className="text-white/60">Seller</dt>
          <dd className="text-right font-bold text-white">
            <a href={store.url} className="underline decoration-[#10b981] decoration-2 underline-offset-4 hover:text-[#6ee7b7]">
              {store.name}
            </a>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-6 py-4">
          <dt className="text-white/60">Card processing</dt>
          <dd className="text-right font-bold text-white">Stripe</dd>
        </div>
        {store.statementDescriptor && (
          <div className="flex items-baseline justify-between gap-6 py-4">
            <dt className="text-white/60">Appears on statement as</dt>
            <dd className="text-right font-bold text-white">{store.statementDescriptor}</dd>
          </div>
        )}
      </dl>

      <p className="mt-8 text-sm leading-relaxed text-white/65">
        You are paying for your {store.name} order, and {store.name}&rsquo;s terms, shipping and refund policies apply to it.
        {store.supportEmail && (
          <>
            {" "}
            Questions about this order:{" "}
            <a
              href={`mailto:${store.supportEmail}`}
              className="font-bold text-white underline decoration-[#10b981] decoration-2 underline-offset-4 hover:text-[#6ee7b7]"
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
