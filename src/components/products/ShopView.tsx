"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import {
  getAllProducts,
  shopFilters,
  type ProductFilter,
} from "@/data/products";
import {
  filterProducts,
  searchProducts,
  sortOptions,
  sortProducts,
  type SortKey,
} from "@/lib/search";
import { cn } from "@/lib/utils";

export type ShopCategory = "all" | ProductFilter;

interface ShopViewProps {
  category: ShopCategory;
  sort: SortKey;
  query: string;
}

/**
 * Keep the URL in sync with the controls without a server round trip.
 * Next.js integrates native history updates with useSearchParams().
 */
function updateUrl(patch: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  window.history.replaceState(null, "", `${url.pathname}${url.search}`);
}

const GRID_SIZES = "(min-width: 1520px) 480px, (min-width: 1024px) 31vw, 47vw";

export function ShopView({ category, sort, query }: ShopViewProps) {
  const all = getAllProducts();
  const searched = query ? searchProducts(query) : all;
  const filtered = filterProducts(searched, category);
  const visible = sortProducts(filtered, sort);

  const showEditorialTile = category === "all" && !query && visible.length >= 6;
  const activeFilterLabel = shopFilters.find((f) => f.id === category)?.label ?? "All";

  return (
    <>
      {/* Sticky toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 border-y hairline bg-canvas">
        <Container className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between md:gap-8">
          <div
            role="group"
            aria-label="Filter by category"
            className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
          >
            {shopFilters.map((filter) => {
              const count = filterProducts(searched, filter.id).length;
              const active = filter.id === category;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    updateUrl({ category: filter.id === "all" ? null : filter.id })
                  }
                  className={cn(
                    "inline-flex h-11 shrink-0 items-center gap-2 rounded-control border px-4 text-sm font-bold transition-colors duration-200",
                    active
                      ? "border-ink bg-ink text-canvas"
                      : "border-ink/25 text-ink hover:border-ink",
                  )}
                >
                  {filter.label}
                  <span
                    className={cn(
                      "text-xs font-medium tabular-nums",
                      active ? "text-canvas/65" : "text-slate",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end md:gap-6">
            <p className="whitespace-nowrap text-sm text-slate" aria-live="polite">
              {visible.length} {visible.length === 1 ? "product" : "products"}
            </p>
            <div className="relative">
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(e) =>
                  updateUrl({ sort: e.target.value === "featured" ? null : e.target.value })
                }
                className="h-11 appearance-none rounded-control border border-ink/25 bg-transparent pl-4 pr-10 text-sm font-bold text-ink transition-colors hover:border-ink focus:border-ink"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2"
                strokeWidth={1.75}
              />
            </div>
          </div>
        </Container>
      </div>

      <Container className="pb-[clamp(4.5rem,9vw,9rem)] pt-10 sm:pt-12">
        {query && (
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4 border-b hairline pb-6">
            <p className="text-base">
              {visible.length > 0 ? "Showing results for " : "No results for "}
              <span className="font-bold">&ldquo;{query}&rdquo;</span>
              {category !== "all" && (
                <span className="text-slate"> in {activeFilterLabel.toLowerCase()}</span>
              )}
            </p>
            <button
              type="button"
              onClick={() => updateUrl({ q: null })}
              className="text-sm font-bold underline underline-offset-4 transition-colors hover:text-slate"
            >
              Clear search
            </button>
          </div>
        )}

        {visible.length === 0 ? (
          <div className="max-w-xl py-16 sm:py-24">
            <p className="display-md">Nothing matches that just yet.</p>
            <p className="lead mt-5 text-slate">
              Try a different category or search term, or see everything we make.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => updateUrl({ q: null, category: null, sort: null })}
                className="inline-flex h-12 items-center justify-center rounded-control border border-ink bg-ink px-6 text-sm font-bold text-canvas transition-colors hover:border-slate hover:bg-slate"
              >
                Clear all filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3">
            {visible.map((product, i) => (
              <ShopItem key={product.id} index={i} showTile={showEditorialTile}>
                <ProductCard product={product} sizes={GRID_SIZES} eager={i < 3} />
              </ShopItem>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}

/** Inserts the full-row editorial tile after the third product on large screens. */
function ShopItem({
  index,
  showTile,
  children,
}: {
  index: number;
  showTile: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      {showTile && index === 2 && <EditorialTile />}
    </>
  );
}

/**
 * Full-row banner between the product rows. The photo sits on top, uncovered,
 * and the copy sits on its own panel below, so text never overlaps products.
 */
function EditorialTile() {
  return (
    <div className="col-span-full hidden overflow-hidden rounded-panel bg-mint lg:block">
      <div className="relative aspect-[3/1] bg-aqua">
        <Image
          src="/images/products/range-banner-nx.webp"
          alt="The NovaXBeauty range lined up on a stone ledge."
          fill
          sizes="(min-width: 1520px) 1440px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-between gap-10 px-10 py-8 xl:px-14">
        <div>
          <p className="eyebrow mb-3 ">
            New here?
          </p>
          <p className="display-sm max-w-[36rem]">
            Not sure where to begin? Start with <span className="accent">the routine.</span>
          </p>
        </div>
        <ButtonLink href="/#routine" size="lg" arrow>
          See the routines
        </ButtonLink>
      </div>
    </div>
  );
}
