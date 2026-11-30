import { getIngredient } from "@/data/ingredients";
import { products, type Product, type ProductFilter } from "@/data/products";

export type SortKey = "featured" | "price-asc" | "price-desc" | "alpha";

export const sortOptions: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "alpha", label: "Alphabetical" },
];

export function isSortKey(value: string | null | undefined): value is SortKey {
  return sortOptions.some((o) => o.id === value);
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
    case "alpha":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "featured":
    default: {
      // Featured products first, preserving catalogue order within each group.
      const order = new Map(products.map((p, i) => [p.id, i]));
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
      });
    }
  }
}

export function filterProducts(
  list: Product[],
  category: "all" | ProductFilter,
): Product[] {
  if (category === "all") return list;
  return list.filter((p) => p.filters.includes(category));
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface Indexed {
  product: Product;
  name: string;
  category: string;
  ingredients: string;
  description: string;
  meta: string;
}

/** Built once; the catalogue is static. */
let index: Indexed[] | null = null;

function getIndex(): Indexed[] {
  if (index) return index;
  index = products.map((product) => {
    const keyIngredientNames = product.keyIngredients
      .map((slug) => getIngredient(slug)?.name ?? slug)
      .join(" ");
    return {
      product,
      name: normalise(product.name),
      category: normalise(`${product.category} ${product.filters.join(" ")}`),
      ingredients: normalise(`${keyIngredientNames} ${product.fullIngredients.join(" ")}`),
      description: normalise(
        `${product.shortDescription} ${product.description.join(" ")} ${product.benefits.join(" ")}`,
      ),
      meta: normalise(`${product.skinTypes.join(" ")} ${product.usage} ${product.size}`),
    };
  });
  return index;
}

/**
 * Client-side product search across name, category, ingredients and
 * description. Every query word must match somewhere (AND), and results
 * are ranked by where the matches occur.
 */
export function searchProducts(query: string): Product[] {
  const words = normalise(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];

  const results: { product: Product; score: number }[] = [];

  for (const entry of getIndex()) {
    let total = 0;
    let matchedAll = true;

    for (const word of words) {
      let score = 0;
      if (entry.name.includes(word)) score += 10;
      if (entry.category.includes(word)) score += 6;
      if (entry.ingredients.includes(word)) score += 5;
      if (entry.description.includes(word)) score += 2;
      if (entry.meta.includes(word)) score += 1;
      if (score === 0) {
        matchedAll = false;
        break;
      }
      total += score;
    }

    if (matchedAll) results.push({ product: entry.product, score: total });
  }

  return results.sort((a, b) => b.score - a.score).map((r) => r.product);
}

export const popularSearches = ["Serum", "Niacinamide", "Hydration", "SPF", "Ceramides"];
