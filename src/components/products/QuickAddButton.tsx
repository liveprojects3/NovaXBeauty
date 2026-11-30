"use client";

import { Plus } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/utils";

/**
 * Quick add overlay for product cards.
 * - Fine pointers (mouse): a full-width bar that slides up on hover/focus.
 * - Coarse pointers (touch): a persistent compact button, no hover needed.
 */
export function QuickAddButton({ product }: { product: Product }) {
  const { add } = useCart();
  const label = `Add ${product.name} to bag`;

  return (
    <>
      <button
        type="button"
        onClick={() => add(product.slug, 1)}
        aria-label={label}
        className="absolute bottom-2.5 right-2.5 grid size-11 place-items-center rounded-control bg-canvas text-ink transition-colors duration-200 hover:bg-ink hover:text-canvas pointer-fine:hidden"
      >
        <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
      </button>

      <button
        type="button"
        onClick={() => add(product.slug, 1)}
        aria-label={label}
        className="absolute inset-x-3 bottom-3 hidden h-12 translate-y-2 items-center justify-center gap-2 rounded-control bg-canvas text-base font-extrabold tracking-[0.01em] text-ink opacity-0 transition-all duration-400 ease-[var(--ease-out-quint)] hover:bg-ink hover:text-canvas focus-visible:translate-y-0 focus-visible:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 pointer-fine:flex"
      >
        <Plus aria-hidden className="size-4" strokeWidth={1.75} />
        Quick add · {formatPrice(product.price)}
      </button>
    </>
  );
}
