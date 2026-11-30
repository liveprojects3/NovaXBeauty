import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/data/products";
import { cn } from "@/lib/utils";

interface ProductGridProps {
  products: Product[];
  /** Columns from the `lg` breakpoint up. Mobile is always two columns. */
  columns?: 3 | 4;
  /** Number of leading cards to load eagerly (above the fold). */
  priorityCount?: number;
  className?: string;
}

export function ProductGrid({
  products,
  columns = 4,
  priorityCount = 0,
  className,
}: ProductGridProps) {
  const sizes =
    columns === 3
      ? "(min-width: 1520px) 480px, (min-width: 1024px) 31vw, 47vw"
      : "(min-width: 1520px) 360px, (min-width: 1024px) 23vw, 47vw";

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14",
        columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
        className,
      )}
    >
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          sizes={sizes}
          eager={i < priorityCount}
        />
      ))}
    </div>
  );
}

