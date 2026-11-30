import Link from "next/link";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { Accordion } from "@/components/ui/Accordion";
import { siteConfig } from "@/config/site";
import { getIngredientBySlugs } from "@/data/ingredients";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/utils";

/** Right-hand column of the product page: identity, benefits, purchase, details. */
export function ProductInfo({ product }: { product: Product }) {
  const ingredients = getIngredientBySlugs(product.keyIngredients);
  const { freeThreshold, handlingTime } = siteConfig.shipping;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="eyebrow text-slate">{product.category}</p>
        {product.badges?.map((badge) => (
          <span
            key={badge}
            className="rounded-[4px] border border-ink/30 px-2 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-ink"
          >
            {badge}
          </span>
        ))}
      </div>

      <h1 className="mt-5 text-[clamp(2.7rem,5vw,5.25rem)] font-extrabold leading-[0.94] tracking-[-0.055em] text-balance">
        {product.name}
      </h1>

      <p className="mt-6 flex items-baseline gap-3">
        <span className="text-2xl font-bold tabular-nums">
          {formatPrice(product.price)}
        </span>
        <span className="text-base text-slate">{product.size}</span>
      </p>

      <p className="lead mt-6 text-slate">{product.shortDescription}</p>

      {/* Benefits */}
      <ul className="mt-7 space-y-3 border-t hairline pt-7">
        {product.benefits.map((benefit) => (
          <li key={benefit} className="flex gap-4 text-base leading-snug">
            <span aria-hidden className="mt-[0.62em] h-px w-5 shrink-0 bg-ink" />
            {benefit}
          </li>
        ))}
      </ul>

      {/* Ingredient highlights */}
      <div className="mt-8">
        <p className="eyebrow mb-3 text-slate">Key ingredients</p>
        <ul className="flex flex-wrap gap-2">
          {ingredients.map((ingredient) => (
            <li key={ingredient.slug}>
              <Link
                href={`/pages/ingredients#${ingredient.slug}`}
                className="inline-flex h-9 items-center rounded-control border border-ink/25 px-3.5 text-sm font-bold transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-canvas"
              >
                {ingredient.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Purchase */}
      <div className="mt-10">
        <ProductPurchase product={product} />
      </div>

      {/* Shipping */}
      <dl className="mt-8 divide-y divide-ink/[0.14] border-y hairline text-sm">
        {[
          ["Shipping", `Free U.S. shipping over $${freeThreshold}`],
          ["Dispatch", handlingTime],
          ["Returns", "30-day returns on unopened items"],
        ].map(([term, value]) => (
          <div key={term} className="flex items-baseline justify-between gap-6 py-3.5">
            <dt className="font-bold">{term}</dt>
            <dd className="text-right text-slate">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Details accordion */}
      <Accordion
        className="mt-10"
        name="product-details"
        defaultOpen="description"
        items={[
          {
            id: "description",
            title: "About this product",
            content: (
              <div className="space-y-4">
                {product.description.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ),
          },
          {
            id: "details",
            title: "Product details",
            content: (
              <dl className="grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-3">
                <dt className="font-bold text-ink">Category</dt>
                <dd>{product.category}</dd>
                <dt className="font-bold text-ink">Size</dt>
                <dd>{product.size}</dd>
                <dt className="font-bold text-ink">Skin types</dt>
                <dd>{product.skinTypes.join(", ")}</dd>
                <dt className="font-bold text-ink">When to use</dt>
                <dd>{product.usage}</dd>
                <dt className="font-bold text-ink">Product ID</dt>
                <dd className="tabular-nums">{product.id.toUpperCase()}</dd>
              </dl>
            ),
          },
          {
            id: "shipping",
            title: "Shipping & returns",
            content: (
              <div className="space-y-4">
                <p>
                  Orders ship within the {siteConfig.shipping.region}. Standard shipping
                  is free on orders over ${freeThreshold}; otherwise a flat $
                  {siteConfig.shipping.flatRate} applies. {handlingTime}.
                </p>
                <p>
                  Unopened items can be returned within 30 days.{" "}
                  <Link
                    href="/pages/shipping-returns"
                    className="font-bold text-ink underline underline-offset-4"
                  >
                    Read the full policy
                  </Link>
                  .
                </p>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
