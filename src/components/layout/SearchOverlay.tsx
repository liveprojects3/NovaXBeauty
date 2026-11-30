"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getFeaturedProducts, type Product } from "@/data/products";
import { useBodyScrollLock, useDialogFocus, useEscapeKey } from "@/lib/hooks";
import { popularSearches, searchProducts } from "@/lib/search";
import { cn, formatPrice } from "@/lib/utils";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

function ResultRow({ product, onClose }: { product: Product; onClose: () => void }) {
  return (
    <li>
      <Link
        href={`/products/${product.slug}`}
        onClick={onClose}
        className="group/row flex items-center gap-4 rounded-card p-2 transition-colors duration-200 hover:bg-ink/[0.06]"
      >
        <span className="relative block aspect-[4/5] w-[4.5rem] shrink-0 overflow-hidden rounded-[6px] bg-ink/[0.06]">
          <Image
            src={product.image.src}
            alt=""
            fill
            sizes="72px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="eyebrow block text-slate">{product.category}</span>
          <span className="mt-1.5 block truncate text-base font-bold">
            {product.name}
          </span>
          <span className="mt-0.5 block text-sm text-slate">
            {product.size} · {formatPrice(product.price)}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Full-width search drawer with live, client-side results. */
export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useBodyScrollLock(open);
  useEscapeKey(open, onClose);
  useDialogFocus(open, panelRef, inputRef);

  // Mount the results (and their images) only once the drawer has been opened,
  // so a closed search never downloads product thumbnails.
  const [everOpened, setEverOpened] = useState(false);
  if (open && !everOpened) setEverOpened(true);

  const trimmed = query.trim();
  const results = useMemo(() => searchProducts(trimmed), [trimmed]);
  const suggestions = useMemo(() => getFeaturedProducts(4), []);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!trimmed) return;
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    onClose();
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-[80] transition-[visibility] duration-500",
        open ? "visible" : "invisible",
      )}
      inert={!open}
    >
      <div
        className={cn(
          "absolute inset-0 bg-ink/55 transition-opacity duration-500 ease-out",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className={cn(
          "absolute inset-x-0 top-0 max-h-[92svh] overflow-y-auto border-b hairline bg-canvas",
          "transition-transform duration-500 ease-[var(--ease-out-quint)]",
          open ? "translate-y-0" : "-translate-y-full",
        )}
      >
        <Container>
          <form
            role="search"
            onSubmit={handleSubmit}
            className="flex h-[var(--header-h)] items-center gap-3 border-b hairline sm:gap-5"
          >
            <Search aria-hidden className="size-5 shrink-0 text-slate" strokeWidth={2} />
            <label htmlFor="site-search" className="sr-only">
              Search skincare
            </label>
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skincare, ingredients…"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-[1.6rem] font-extrabold tracking-[-0.04em] text-ink placeholder:text-slate/55 focus:outline-none sm:text-[2.6rem]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="hidden text-sm font-bold text-slate underline-offset-4 hover:text-ink hover:underline sm:block"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control transition-colors hover:bg-ink/[0.07]"
            >
              <X aria-hidden className="size-5" strokeWidth={2} />
            </button>
          </form>

          <div className="py-8 sm:py-10">
            {everOpened && (
            <>
            {trimmed === "" ? (
              <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
                <div>
                  <p className="eyebrow mb-4 text-slate">Popular searches</p>
                  <ul className="flex flex-wrap gap-2 lg:flex-col lg:items-start lg:gap-1">
                    {popularSearches.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            inputRef.current?.focus();
                          }}
                          className="rounded-control border border-ink/25 px-3.5 py-2 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-canvas lg:border-0 lg:px-0 lg:py-1.5 lg:text-base lg:hover:bg-transparent lg:hover:text-slate"
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="eyebrow mb-4 text-slate">The daily four</p>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {suggestions.map((product) => (
                      <ResultRow key={product.id} product={product} onClose={onClose} />
                    ))}
                  </ul>
                </div>
              </div>
            ) : results.length > 0 ? (
              <div>
                <div className="mb-5 flex items-center justify-between gap-4">
                  <p className="eyebrow text-slate" aria-live="polite">
                    {results.length} {results.length === 1 ? "result" : "results"} for
                    &ldquo;{trimmed}&rdquo;
                  </p>
                  <Link
                    href={`/shop?q=${encodeURIComponent(trimmed)}`}
                    onClick={onClose}
                    className="text-sm font-bold underline underline-offset-4 transition-colors hover:text-slate"
                  >
                    View all in shop
                  </Link>
                </div>
                <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                  {results.map((product) => (
                    <ResultRow key={product.id} product={product} onClose={onClose} />
                  ))}
                </ul>
              </div>
            ) : (
              <div className="max-w-xl py-6" aria-live="polite">
                <p className="display-sm">No results for &ldquo;{trimmed}&rdquo;.</p>
                <p className="mt-4 text-slate">
                  Try a product type, such as serum or sunscreen, or an ingredient like
                  niacinamide.
                </p>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="mt-6 inline-block text-sm font-bold underline underline-offset-4 hover:text-slate"
                >
                  Browse all skincare
                </Link>
              </div>
            )}
            </>
            )}
          </div>
        </Container>
      </div>
    </div>
  );
}
