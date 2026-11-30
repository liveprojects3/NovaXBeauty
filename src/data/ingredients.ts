/**
 * Ingredient education data (illustrative, plain-language, non-medical).
 * Product pages and the ingredients page both read from here.
 */

export type IngredientGroup = "hydration" | "barrier" | "renewal" | "protection";

export interface Ingredient {
  slug: string;
  name: string;
  group: IngredientGroup;
  /** Very short descriptor shown as a label, e.g. "Humectant". */
  type: string;
  /** One-sentence summary of what it does. */
  summary: string;
  /** Longer editorial explanation. */
  detail: string;
  /** Flagged when the ingredient belongs to an illustrative, unconfirmed formula. */
  illustrative?: boolean;
}

export interface IngredientGroupInfo {
  id: IngredientGroup;
  title: string;
  tagline: string;
  description: string;
  image: { src: string; alt: string };
  ingredientSlugs: string[];
}

export const ingredientGroups: IngredientGroupInfo[] = [
  {
    id: "hydration",
    title: "Hydration",
    tagline: "Water, held where skin needs it.",
    description:
      "Water-binding ingredients that help skin feel plump, smooth and comfortable through the day.",
    image: {
      src: "/images/ingredients/ingredient-hydration.webp",
      alt: "Macro view of clear hydrating gel beads in soft blue light.",
    },
    ingredientSlugs: ["hyaluronic-acid", "glycerin", "panthenol", "aloe-vera"],
  },
  {
    id: "barrier",
    title: "Barrier",
    tagline: "Comfort that lasts.",
    description:
      "Skin-identical lipids and lightweight emollients that help support the skin barrier and keep moisture in.",
    image: {
      src: "/images/ingredients/ingredient-barrier.webp",
      alt: "Smooth swirl of rich cream with a soft ceramic finish.",
    },
    ingredientSlugs: ["ceramides", "squalane", "niacinamide"],
  },
  {
    id: "renewal",
    title: "Renewal",
    tagline: "Refined texture, more even-looking tone.",
    description:
      "Targeted ingredients designed to improve the appearance of uneven tone and refine the look of skin texture.",
    image: {
      src: "/images/ingredients/ingredient-renewal.webp",
      alt: "A single bead of clear serum on a deep navy surface.",
    },
    ingredientSlugs: ["niacinamide", "zinc-pca", "panthenol"],
  },
];

export const ingredients: Ingredient[] = [
  {
    slug: "glycerin",
    name: "Glycerin",
    group: "hydration",
    type: "Humectant",
    summary: "Draws water to the skin's surface so it feels soft and comfortable.",
    detail:
      "One of the most reliable moisturizing ingredients in skincare. Glycerin attracts and holds water, which helps skin feel supple and keeps textures light and easy to layer.",
  },
  {
    slug: "hyaluronic-acid",
    name: "Hyaluronic Acid",
    group: "hydration",
    type: "Humectant",
    summary: "Binds water to leave skin feeling plump, smooth and refreshed.",
    detail:
      "Hyaluronic acid can hold many times its weight in water. In a lightweight serum it gives skin an immediate, bouncy feel and a smoother look without heaviness.",
  },
  {
    slug: "panthenol",
    name: "Panthenol",
    group: "hydration",
    type: "Conditioning",
    summary: "A comforting ingredient that helps skin feel soft and hydrated.",
    detail:
      "Panthenol, also known as provitamin B5, conditions the skin and helps it hold on to moisture. It is gentle and pairs well with almost every other ingredient in a routine.",
  },
  {
    slug: "aloe-vera",
    name: "Aloe Vera",
    group: "hydration",
    type: "Botanical",
    summary: "Lightweight, water-rich moisture with a fresh, comfortable feel.",
    detail:
      "Aloe leaf juice is mostly water with naturally occurring sugars that add a cooling, fresh feel. In a cleanser it helps skin feel comfortable rather than tight after washing.",
  },
  {
    slug: "ceramides",
    name: "Ceramides",
    group: "barrier",
    type: "Skin-identical lipid",
    summary: "Lipids found naturally in skin that help support the moisture barrier.",
    detail:
      "Ceramides are part of the lipid structure that holds skin cells together. Replenishing them in a moisturizer helps skin feel cushioned and reduces the look of dryness.",
  },
  {
    slug: "squalane",
    name: "Squalane",
    group: "barrier",
    type: "Emollient",
    summary: "A light, non-greasy emollient that softens and seals in moisture.",
    detail:
      "Squalane is a stable, skin-friendly oil that absorbs quickly. It softens the skin's surface and helps lock in the hydration provided by other ingredients.",
  },
  {
    slug: "niacinamide",
    name: "Niacinamide",
    group: "renewal",
    type: "Vitamin B3",
    summary:
      "Helps improve the look of uneven tone and refine the appearance of pores.",
    detail:
      "Niacinamide is a versatile form of vitamin B3. It is designed to support the skin barrier while helping skin look more even and balanced over time with consistent daily use.",
  },
  {
    slug: "zinc-pca",
    name: "Zinc PCA",
    group: "renewal",
    type: "Balancing",
    summary: "Helps keep the look of excess shine in check through the day.",
    detail:
      "Zinc PCA is a zinc salt of a molecule naturally found in skin. It is used to help balance the appearance of oiliness, which makes it a natural partner for niacinamide.",
  },
  {
    slug: "zinc-oxide",
    name: "Zinc Oxide",
    group: "protection",
    type: "Mineral UV filter",
    summary: "A mineral filter used in sunscreen to help shield skin from UV light.",
    detail:
      "Zinc oxide sits on the skin's surface and helps protect against UVA and UVB. Shown here as an illustrative formulation for Daily Veil SPF 50 until the final formula and testing are confirmed.",
    illustrative: true,
  },
];

export function getIngredient(slug: string): Ingredient | undefined {
  return ingredients.find((i) => i.slug === slug);
}

export function getIngredientBySlugs(slugs: string[]): Ingredient[] {
  return slugs
    .map((slug) => getIngredient(slug))
    .filter((i): i is Ingredient => Boolean(i));
}
