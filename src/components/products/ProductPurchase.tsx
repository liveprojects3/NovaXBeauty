"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { QuantitySelector } from "@/components/products/QuantitySelector";
import { Button } from "@/components/ui/Button";
import type { Product } from "@/data/products";
import { cn, formatPrice } from "@/lib/utils";

/**
 * Quantity + add to bag. On small screens a sticky bar slides up once the
 * main button scrolls out of view, so the primary action is always in reach.
 */
export function ProductPurchase({ product }: { product: Product }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [pastButton, setPastButton] = useState(false);
  const [footerInView, setFooterInView] = useState(false);
  // Hide the bar once the footer is on screen so it never covers it.
  const barVisible = pastButton && !footerInView;
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show the bar only after the button has scrolled above the viewport.
        setPastButton(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(anchor);

    const footer = document.querySelector("footer");
    const footerObserver = footer
      ? new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting), { threshold: 0 })
      : null;
    if (footer) footerObserver?.observe(footer);

    return () => {
      observer.disconnect();
      footerObserver?.disconnect();
    };
  }, []);

  const handleAdd = () => add(product.slug, quantity);

  return (
    <>
      <div ref={anchorRef} className="flex flex-col gap-3 sm:flex-row">
        <QuantitySelector
          value={quantity}
          onChange={setQuantity}
          label={product.name}
          className="self-start sm:self-auto"
        />
        <Button size="lg" fullWidth onClick={handleAdd} className="flex-1">
          Add to bag · {formatPrice(product.price * quantity)}
        </Button>
      </div>

      {/* Mobile sticky bar */}
      <div
        aria-hidden={!barVisible}
        inert={!barVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t hairline bg-canvas px-[var(--gutter)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-500 ease-[var(--ease-out-quint)] lg:hidden",
          barVisible ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{product.name}</p>
            <p className="text-sm text-slate">
              {formatPrice(product.price)} · {product.size}
            </p>
          </div>
          <Button size="md" onClick={() => add(product.slug, 1)}>
            Add to bag
          </Button>
        </div>
      </div>
    </>
  );
}
