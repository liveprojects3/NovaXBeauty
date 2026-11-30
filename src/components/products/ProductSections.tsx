import Link from "next/link";
import { getIngredientBySlugs } from "@/data/ingredients";
import type { Product } from "@/data/products";

/** "What's inside": key ingredient explanations beside the full ingredient list. */
export function ProductIngredients({ product }: { product: Product }) {
  const key = getIngredientBySlugs(product.keyIngredients);

  return (
    <section aria-labelledby="inside-heading" className="px-[var(--gutter)]">
      <div className="rounded-panel bg-mint p-6 sm:p-10 lg:p-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="reveal lg:col-span-5">
            <p className="eyebrow mb-6 text-slate">Ingredients</p>
            <h2 id="inside-heading" className="display-lg">
              What&rsquo;s <span className="accent">inside.</span>
            </h2>

            <div className="mt-10 rounded-card bg-canvas p-6 sm:p-8">
              <h3 className="eyebrow text-slate">Full ingredient list</h3>
              <p className="mt-4 text-base leading-[1.8]">
                {product.fullIngredients.join(", ")}.
              </p>
              <p className="mt-5 border-t hairline pt-5 text-sm leading-relaxed text-slate">
                {product.ingredientsNote}
              </p>
            </div>
          </div>

          <ul className="reveal border-t hairline lg:col-span-7 lg:col-start-6">
            {key.map((ingredient, i) => (
              <li
                key={ingredient.slug}
                className="grid gap-4 border-b hairline py-8 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-8 sm:py-10"
              >
                <span className="text-3xl font-extrabold text-slate">0{i + 1}</span>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h3 className="display-sm">{ingredient.name}</h3>
                    <p className="eyebrow text-slate">{ingredient.type}</p>
                    {ingredient.illustrative && (
                      <span className="eyebrow rounded-[4px] border border-ink/30 px-2 py-1 text-[10.5px] text-slate">
                        Illustrative
                      </span>
                    )}
                  </div>
                  <p className="mt-4 max-w-[36rem] text-base leading-relaxed text-slate">
                    {ingredient.detail}
                  </p>
                  <Link
                    href={`/pages/ingredients#${ingredient.slug}`}
                    className="mt-5 inline-block text-sm font-bold underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
                  >
                    More about {ingredient.name}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** "How to use": directions in an inset dark panel. */
export function ProductUsage({ product }: { product: Product }) {
  return (
    <section aria-labelledby="usage-heading" className="mt-3 px-[var(--gutter)]">
      <div className="on-dark overflow-hidden rounded-panel bg-ink text-canvas">
      <div className="grid lg:grid-cols-12">
        <div className="p-8 sm:p-12 lg:col-span-5 lg:p-16">
          <p className="eyebrow mb-6 text-teal">
            Directions
          </p>
          <h2 id="usage-heading" className="display-lg">
            How to <span className="accent">use.</span>
          </h2>
          <p className="mt-8 inline-flex rounded-control bg-teal px-4 py-2.5 text-base font-extrabold text-ink">
            {product.usage}
          </p>
        </div>
        <ol className="border-t-2 hairline-light lg:col-span-7 lg:border-l-2 lg:border-t-0">
          {product.directions.map((step, i) => (
            <li
              key={step}
              className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 border-b-2 px-8 py-8 last:border-b-0 sm:px-12 lg:px-14 hairline-light sm:py-10 lg:grid-cols-[6rem_1fr] lg:py-12"
            >
              <span className="text-5xl font-extrabold leading-none tracking-[-0.05em] text-teal lg:text-6xl">
                0{i + 1}
              </span>
              <p className="text-xl font-bold leading-snug sm:text-2xl">{step}</p>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}
