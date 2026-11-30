import Image from "next/image";
import Link from "next/link";
import { QuickAddButton } from "@/components/products/QuickAddButton";
import type { Product } from "@/data/products";
import { cn, formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  /** `sizes` hint for next/image, matched to the grid the card lives in. */
  sizes?: string;
  /** Above-the-fold image: loads eagerly instead of lazily. */
  eager?: boolean;
  className?: string;
}

/**
 * Editorial product card: the image leads, copy stays quiet.
 * Every card uses the same 4:5 ratio so grids stay perfectly aligned.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  eager,
  className,
}: ProductCardProps) {
  const href = `/products/${product.slug}`;
  const badge = product.badges?.[0];

  return (
    <article className={cn("group/card flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-card bg-mint">
        <Link href={href} tabIndex={-1} aria-hidden className="block">
          <div className="relative aspect-[4/5]">
            <Image
              src={product.image.src}
              alt={product.image.alt}
              fill
              sizes={sizes}
              loading={eager ? "eager" : undefined}
              className="object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-quint)] group-hover/card:scale-[1.045]"
            />
          </div>
        </Link>

        {badge && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-[4px] bg-teal px-2.5 py-1.5 text-xs font-extrabold uppercase leading-none tracking-[0.1em] text-ink sm:left-3 sm:top-3">
            {badge}
          </span>
        )}

        <QuickAddButton product={product} />
      </div>

      <div className="mt-4 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
        <div className="min-w-0">
          <p className="eyebrow text-slate">{product.category}</p>
          <h3 className="mt-2 text-lg font-extrabold leading-tight tracking-[-0.02em] sm:text-xl">
            <Link href={href} className="transition-colors duration-200 hover:text-slate">
              {product.name}
            </Link>
          </h3>
        </div>
        <p className="text-lg font-extrabold tabular-nums sm:text-xl">
          {formatPrice(product.price)}
        </p>
      </div>

      <p className="mt-2 hidden max-w-[36ch] text-base leading-relaxed text-slate sm:line-clamp-2">
        {product.shortDescription}
      </p>
    </article>
  );
}
