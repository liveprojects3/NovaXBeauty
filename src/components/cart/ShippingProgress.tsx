"use client";

import { siteConfig } from "@/config/site";
import { cn, formatMoney } from "@/lib/utils";

interface ShippingProgressProps {
  subtotal: number;
  remaining: number;
  qualifies: boolean;
  className?: string;
}

/** Free-shipping progress meter shared by the cart drawer and cart page. */
export function ShippingProgress({
  subtotal,
  remaining,
  qualifies,
  className,
}: ShippingProgressProps) {
  const threshold = siteConfig.shipping.freeThreshold;
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div className={className}>
      <p className="text-sm font-medium" aria-live="polite">
        {qualifies
          ? "You've unlocked free shipping."
          : `You're ${formatMoney(remaining)} away from free shipping.`}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-3 h-1 w-full overflow-hidden rounded-[2px] bg-ink/15"
      >
        <div
          className={cn(
            "h-full rounded-[2px] bg-ink transition-[width] duration-500 ease-out",
            qualifies && "bg-slate",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
