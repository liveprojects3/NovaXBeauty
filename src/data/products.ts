/**
 * Centralised product catalogue.
 *
 * IMPORTANT: these are illustrative demo products and formulations, not
 * verified commercial products. Replace this file's content when real product
 * information is confirmed. Everything on the site reads from here.
 */

export type ProductCategory =
  | "Cleanser"
  | "Serum"
  | "Moisturizer"
  | "Treatment Serum"
  | "Sunscreen"
  | "Treatment";

/** Shop filter ids (a product can belong to more than one). */
export type ProductFilter =
  | "cleansers"
  | "serums"
  | "moisturizers"
  | "sunscreen"
  | "treatments";

export interface ProductImage {
  src: string;
  alt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  filters: ProductFilter[];
  /** Price in whole US dollars. */
  price: number;
  size: string;
  shortDescription: string;
  description: string[];
  /** Slugs from src/data/ingredients.ts. */
  keyIngredients: string[];
  /** Full ingredient list (INCI-style), illustrative. */
  fullIngredients: string[];
  /** Shown beneath the full ingredient list. */
  ingredientsNote: string;
  skinTypes: string[];
  usage: string;
  directions: string[];
  benefits: string[];
  /** Main image: used on listings, cards and as the first gallery image. */
  image: ProductImage;
  /** Additional gallery images shown after the main image. */
  gallery: ProductImage[];
  featured: boolean;
  badges?: string[];
}

const IMG = "/images/products";

function productImages(
  prefix: string,
  name: string,
): { image: ProductImage; gallery: ProductImage[] } {
  return {
    image: {
      src: `${IMG}/${prefix}-main-nx.webp`,
      alt: `${name} packaging shown on a clean studio backdrop`,
    },
    gallery: [
      {
        src: `${IMG}/${prefix}-texture.webp`,
        alt: `Swatch showing the texture of ${name}`,
      },
    ],
  };
}

const ILLUSTRATIVE_NOTE =
  "Illustrative ingredient list shown for demonstration. This is not a verified formulation and will be replaced with the confirmed list before launch.";

export const products: Product[] = [
  {
    id: "gps-001",
    name: "Pure Balance Gel Cleanser",
    slug: "pure-balance-gel-cleanser",
    category: "Cleanser",
    filters: ["cleansers"],
    price: 24,
    size: "150 ml",
    shortDescription:
      "A gentle daily cleanser that removes buildup while leaving skin feeling fresh and comfortable.",
    description: [
      "Pure Balance is a soft, clear gel that lathers lightly and rinses clean. It is designed to lift away the day's buildup without leaving skin feeling tight or stripped.",
      "Glycerin and panthenol keep the formula comfortable, while aloe vera adds a fresh, water-light feel. It is the simplest possible first step, morning and evening.",
    ],
    keyIngredients: ["glycerin", "panthenol", "aloe-vera"],
    fullIngredients: [
      "Water (Aqua)",
      "Glycerin",
      "Cocamidopropyl Betaine",
      "Decyl Glucoside",
      "Sodium Cocoyl Glycinate",
      "Panthenol",
      "Aloe Barbadensis Leaf Juice",
      "Xanthan Gum",
      "Citric Acid",
      "Sodium Benzoate",
      "Potassium Sorbate",
    ],
    ingredientsNote: ILLUSTRATIVE_NOTE,
    skinTypes: ["Normal", "Combination", "Oily"],
    usage: "Morning and evening.",
    directions: [
      "Wet your face with lukewarm water.",
      "Massage one to two pumps over damp skin for 30 seconds, avoiding the eye area.",
      "Rinse thoroughly and pat dry. Follow with your serum and moisturizer.",
    ],
    benefits: [
      "Removes buildup without a tight feeling",
      "Lightly lathering, rinses clean",
      "Comfortable for daily use",
    ],
    ...productImages("pure-balance-cleanser", "Pure Balance Gel Cleanser"),
    featured: true,
    badges: ["Daily essential"],
  },
  {
    id: "gps-002",
    name: "Cloudburst Hydrating Serum",
    slug: "cloudburst-hydrating-serum",
    category: "Serum",
    filters: ["serums"],
    price: 38,
    size: "30 ml",
    shortDescription:
      "A lightweight hydration serum designed to leave skin feeling plump, smooth, and refreshed.",
    description: [
      "Cloudburst is a weightless, water-clear serum built around hyaluronic acid. It sinks in quickly and layers easily under moisturizer and sunscreen.",
      "Glycerin and panthenol support the hydration, so skin feels plump and smooth rather than coated. It suits every skin type and works as well in the morning as it does at night.",
    ],
    keyIngredients: ["hyaluronic-acid", "glycerin", "panthenol"],
    fullIngredients: [
      "Water (Aqua)",
      "Glycerin",
      "Propanediol",
      "Sodium Hyaluronate (Hyaluronic Acid)",
      "Panthenol",
      "Betaine",
      "Xanthan Gum",
      "Citric Acid",
      "Sodium Benzoate",
      "Potassium Sorbate",
    ],
    ingredientsNote: ILLUSTRATIVE_NOTE,
    skinTypes: ["All skin types"],
    usage: "Morning and evening.",
    directions: [
      "After cleansing, place two to three drops in your palm.",
      "Press gently into face and neck while skin is still slightly damp.",
      "Follow with moisturizer, and sunscreen in the morning.",
    ],
    benefits: [
      "Leaves skin feeling plump and smooth",
      "Water-light, fast-absorbing texture",
      "Layers easily with the rest of your routine",
    ],
    ...productImages("cloudburst-serum", "Cloudburst Hydrating Serum"),
    featured: true,
    badges: ["New"],
  },
  {
    id: "gps-003",
    name: "Barrier Repair Moisturizer",
    slug: "barrier-repair-moisturizer",
    category: "Moisturizer",
    filters: ["moisturizers"],
    price: 34,
    size: "50 ml",
    shortDescription:
      "A comforting daily moisturizer designed to support the skin barrier and replenish moisture.",
    description: [
      "A cushiony, fast-melting cream that is made to support the skin barrier. Ceramides replenish the lipids skin naturally contains, while squalane softens and seals in moisture.",
      "Niacinamide helps skin look balanced and even over time. The result is a moisturizer that feels rich enough for dry days and light enough to wear under sunscreen.",
    ],
    keyIngredients: ["ceramides", "squalane", "niacinamide"],
    fullIngredients: [
      "Water (Aqua)",
      "Squalane",
      "Glycerin",
      "Niacinamide",
      "Caprylic/Capric Triglyceride",
      "Cetearyl Alcohol",
      "Glyceryl Stearate",
      "Ceramide NP",
      "Ceramide AP",
      "Ceramide EOP",
      "Cholesterol",
      "Phytosphingosine",
      "Xanthan Gum",
      "Phenoxyethanol",
      "Ethylhexylglycerin",
    ],
    ingredientsNote: ILLUSTRATIVE_NOTE,
    skinTypes: ["Dry", "Normal", "Combination"],
    usage: "Morning and evening.",
    directions: [
      "Apply a pea-sized amount to the face and neck after serum.",
      "Smooth in using upward motions until absorbed.",
      "Use in the morning before sunscreen, and again in the evening.",
    ],
    benefits: [
      "Supports the skin barrier",
      "Replenishes moisture all day",
      "Comfortable under sunscreen and makeup",
    ],
    ...productImages("barrier-repair-moisturizer", "Barrier Repair Moisturizer"),
    featured: true,
  },
  {
    id: "gps-004",
    name: "Clarity Renewal Serum",
    slug: "clarity-renewal-serum",
    category: "Treatment Serum",
    filters: ["serums", "treatments"],
    price: 42,
    size: "30 ml",
    shortDescription:
      "A targeted skincare treatment designed to improve the appearance of uneven tone and refine skin texture.",
    description: [
      "Clarity is an evening treatment serum for skin that wants a smoother, more even look. Niacinamide leads, supported by zinc PCA to help keep the look of shine in check.",
      "Panthenol keeps the formula comfortable, so it fits into a daily routine without drama. Consistency is what counts: with regular use, skin tone and texture look more refined.",
    ],
    keyIngredients: ["niacinamide", "zinc-pca", "panthenol"],
    fullIngredients: [
      "Water (Aqua)",
      "Niacinamide",
      "Propanediol",
      "Glycerin",
      "Zinc PCA",
      "Panthenol",
      "Xanthan Gum",
      "Citric Acid",
      "Phenoxyethanol",
      "Ethylhexylglycerin",
    ],
    ingredientsNote: ILLUSTRATIVE_NOTE,
    skinTypes: ["Combination", "Oily", "Normal"],
    usage: "Evening.",
    directions: [
      "After cleansing, apply two to three drops to the whole face.",
      "Smooth over skin and allow to absorb for a minute.",
      "Follow with moisturizer. Use in the evening only.",
    ],
    benefits: [
      "Improves the appearance of uneven tone",
      "Refines the look of skin texture",
      "Helps balance the look of shine",
    ],
    ...productImages("clarity-renewal-serum", "Clarity Renewal Serum"),
    featured: false,
    badges: ["Targeted"],
  },
  {
    id: "gps-005",
    name: "Daily Veil SPF 50",
    slug: "daily-veil-spf-50",
    category: "Sunscreen",
    filters: ["sunscreen"],
    price: 29,
    size: "50 ml",
    shortDescription:
      "A lightweight daily sunscreen designed to provide broad-spectrum SPF 50 protection.",
    description: [
      "Daily Veil is a lightweight, everyday sunscreen designed to provide broad-spectrum SPF 50 protection and to wear comfortably under makeup.",
      "This page shows an illustrative formulation built around a mineral UV filter. Final ingredients, SPF testing and labelling will be confirmed before launch.",
    ],
    keyIngredients: ["zinc-oxide", "glycerin", "squalane"],
    fullIngredients: [
      "Zinc Oxide",
      "Water (Aqua)",
      "Caprylic/Capric Triglyceride",
      "Squalane",
      "Glycerin",
      "Polyglyceryl-3 Polyricinoleate",
      "Cetearyl Alcohol",
      "Tocopherol",
      "Xanthan Gum",
      "Phenoxyethanol",
    ],
    ingredientsNote:
      "Illustrative formulation only. The final ingredient list and broad-spectrum SPF 50 testing will be confirmed before this product launches.",
    skinTypes: ["All skin types"],
    usage: "Morning; reapply as directed.",
    directions: [
      "Apply generously as the last step of your morning routine, 15 minutes before sun exposure.",
      "Use about two finger-lengths for the face and neck.",
      "Reapply at least every two hours, and after swimming or sweating.",
    ],
    benefits: [
      "Designed for broad-spectrum SPF 50 protection",
      "Lightweight texture for daily wear",
      "Sits comfortably under makeup",
    ],
    ...productImages("daily-veil-spf", "Daily Veil SPF 50"),
    featured: true,
    badges: ["SPF 50"],
  },
  {
    id: "gps-006",
    name: "Overnight Recovery Mask",
    slug: "overnight-recovery-mask",
    category: "Treatment",
    filters: ["treatments"],
    price: 36,
    size: "60 ml",
    shortDescription:
      "A rich overnight treatment designed to leave skin feeling nourished and comfortable by morning.",
    description: [
      "A rich, cushioning overnight treatment for skin that wants a little extra care. Squalane and ceramides soften and support the barrier while glycerin holds moisture in as you sleep.",
      "Use it in place of your moisturizer a few evenings a week, or whenever skin feels like it needs more comfort.",
    ],
    keyIngredients: ["squalane", "glycerin", "ceramides"],
    fullIngredients: [
      "Water (Aqua)",
      "Squalane",
      "Glycerin",
      "Caprylic/Capric Triglyceride",
      "Cetearyl Alcohol",
      "Glyceryl Stearate",
      "Ceramide NP",
      "Ceramide AP",
      "Ceramide EOP",
      "Cholesterol",
      "Tocopherol",
      "Xanthan Gum",
      "Phenoxyethanol",
      "Ethylhexylglycerin",
    ],
    ingredientsNote: ILLUSTRATIVE_NOTE,
    skinTypes: ["Dry", "Normal"],
    usage: "Evening.",
    directions: [
      "After cleansing and serum, apply an even layer to face and neck.",
      "Leave on overnight and rinse off in the morning if desired.",
      "Use two to three evenings a week, or as your skin needs.",
    ],
    benefits: [
      "Leaves skin nourished by morning",
      "Rich yet non-greasy overnight comfort",
      "Supports a dry or tired-looking complexion",
    ],
    ...productImages("overnight-recovery-mask", "Overnight Recovery Mask"),
    featured: false,
    badges: ["Overnight"],
  },
];

/* -------------------------------------------------------------------------- */
/* Selectors                                                                   */
/* -------------------------------------------------------------------------- */

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(limit = 4): Product[] {
  return products.filter((p) => p.featured).slice(0, limit);
}

/** Every product that lists the given ingredient slug as a key ingredient. */
export function getProductsByIngredient(ingredientSlug: string): Product[] {
  return products.filter((p) => p.keyIngredients.includes(ingredientSlug));
}

/**
 * Related products: others ranked by shared skin types and ingredients,
 * so complementary formulas surface first.
 */
export function getRelatedProducts(slug: string, limit = 4): Product[] {
  const current = getProductBySlug(slug);
  if (!current) return products.slice(0, limit);

  return products
    .filter((p) => p.slug !== slug)
    .map((p) => {
      const sharedSkin = p.skinTypes.filter((t) => current.skinTypes.includes(t)).length;
      const sharedIngredients = p.keyIngredients.filter((i) =>
        current.keyIngredients.includes(i),
      ).length;
      const differentCategory = p.category !== current.category ? 2 : 0;
      return { p, score: sharedSkin + sharedIngredients + differentCategory };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);
}

export const shopFilters: { id: "all" | ProductFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "cleansers", label: "Cleansers" },
  { id: "serums", label: "Serums" },
  { id: "moisturizers", label: "Moisturizers" },
  { id: "sunscreen", label: "Sunscreen" },
  { id: "treatments", label: "Treatments" },
];
