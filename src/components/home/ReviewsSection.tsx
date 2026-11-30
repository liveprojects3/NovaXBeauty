import Link from "next/link";
import { Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getProductBySlug } from "@/data/products";
import { reviews } from "@/data/reviews";

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={i < rating ? "size-[18px] fill-ink text-ink" : "size-[18px] text-ink/25"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

/**
 * Reviews are demo placeholders. The section always says so, and reads from
 * src/data/reviews.ts so real reviews can replace the array later.
 */
export function ReviewsSection() {
  const hasDemo = reviews.some((r) => r.isDemo);

  return (
    <section aria-labelledby="reviews-heading" className="section-y">
      <Container>
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
          <SectionHeading
            id="reviews-heading"
            eyebrow="Reviews"
            title={
              <>
                Made for <span className="accent">daily use.</span>
              </>
            }
            size="md"
          />
          {hasDemo && (
            <p
              role="note"
              className="max-w-sm rounded-card border border-ink/20 px-4 py-3 text-sm leading-relaxed text-slate"
            >
              <span className="mr-2 rounded-[3px] bg-ink px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-canvas">
                Demo
              </span>
              Placeholder reviews, not from real customers.
            </p>
          )}
        </div>

        <ul className="reveal grid gap-3 md:grid-cols-3">
          {reviews.map((review) => {
            const product = getProductBySlug(review.productSlug);
            return (
              <li
                key={review.id}
                className="flex min-h-[19rem] flex-col justify-between rounded-panel bg-mint p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <Stars rating={review.rating} />
                    {review.isDemo && (
                      <span className="rounded-[3px] border border-ink/30 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate">
                        Demo
                      </span>
                    )}
                  </div>
                  <h3 className="display-sm mt-6">{review.title}</h3>
                  <p className="mt-4 text-base leading-relaxed text-ink/75">{review.body}</p>
                </div>
                <p className="mt-8 text-sm text-slate">
                  {review.author}
                  {product && (
                    <>
                      {" "}
                      &middot;{" "}
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-bold text-ink underline decoration-teal decoration-2 underline-offset-4 hover:decoration-ink"
                      >
                        {product.name}
                      </Link>
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
