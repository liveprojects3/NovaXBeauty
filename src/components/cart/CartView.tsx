"use client";

import { useCart } from "@/components/cart/CartProvider";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { ProductCard } from "@/components/products/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getFeaturedProducts } from "@/data/products";

export function CartView() {
  const { lines, count, clear } = useCart();
  const empty = lines.length === 0;

  return (
    <Container className="pb-24 pt-10 sm:pt-14 lg:pb-32">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b hairline pb-8 sm:pb-10">
        <div>
          <p className="eyebrow mb-4 text-slate">Shopping bag</p>
          <h1 className="display-lg">Your bag</h1>
        </div>
        {!empty && (
          <p className="text-base text-slate">
            {count} {count === 1 ? "item" : "items"}
          </p>
        )}
      </header>

      {empty ? (
        <section aria-labelledby="empty-heading" className="pt-14 sm:pt-20">
          <div className="max-w-xl">
            <h2 id="empty-heading" className="display-md">
              Nothing here yet.
            </h2>
            <p className="lead mt-5 text-slate">
              Your bag is empty. Begin with the essentials below, or browse the full
              range.
            </p>
            <div className="mt-8">
              <ButtonLink href="/shop" size="lg" arrow>
                Shop skincare
              </ButtonLink>
            </div>
          </div>

          <div className="mt-16 sm:mt-20">
            <p className="eyebrow mb-6 text-slate">Start with the essentials</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {getFeaturedProducts(4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  sizes="(min-width: 1024px) 22vw, 46vw"
                  eager
                />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="mt-2 grid gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_28rem]">
          <section aria-label="Items in your bag">
            <ul>
              {lines.map((line) => (
                <CartItem key={line.product.slug} line={line} variant="page" />
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
              <ButtonLink href="/shop" variant="secondary" size="sm">
                Continue shopping
              </ButtonLink>
              <button
                type="button"
                onClick={clear}
                className="text-sm font-bold text-slate underline-offset-4 transition-colors hover:text-ink hover:underline"
              >
                Clear bag
              </button>
            </div>
          </section>

          <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <CartSummary />
          </div>
        </div>
      )}
    </Container>
  );
}
