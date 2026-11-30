/**
 * DEMO REVIEWS ONLY.
 *
 * These are placeholder entries written to show how the reviews section will
 * look. They are NOT from real customers. The section always labels them as
 * demo content. When real reviews exist, replace this array (and set
 * `isDemo: false` on each entry) or swap the loader for a reviews provider.
 */

export interface Review {
  id: string;
  /** True for placeholder content. The UI shows a Demo label for these. */
  isDemo: boolean;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  productSlug: string;
}

export const reviews: Review[] = [
  {
    id: "demo-review-1",
    isDemo: true,
    author: "Demo reviewer A.",
    rating: 5,
    title: "A routine I can actually keep",
    body: "Placeholder text. The serum absorbs quickly and layers well under moisturizer, which makes a morning routine feel effortless.",
    productSlug: "cloudburst-hydrating-serum",
  },
  {
    id: "demo-review-2",
    isDemo: true,
    author: "Demo reviewer B.",
    rating: 5,
    title: "Comfortable, not heavy",
    body: "Placeholder text. A moisturizer that feels cushioning without sitting on top of the skin. Good under sunscreen.",
    productSlug: "barrier-repair-moisturizer",
  },
  {
    id: "demo-review-3",
    isDemo: true,
    author: "Demo reviewer C.",
    rating: 4,
    title: "Gentle and simple",
    body: "Placeholder text. A cleanser that does the job without leaving skin tight. Easy first step for morning and evening.",
    productSlug: "pure-balance-gel-cleanser",
  },
];
