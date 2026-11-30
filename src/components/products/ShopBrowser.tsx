"use client";

import { useSearchParams } from "next/navigation";
import { ShopView, type ShopCategory } from "@/components/products/ShopView";
import { shopFilters } from "@/data/products";
import { isSortKey } from "@/lib/search";

function parseCategory(value: string | null): ShopCategory {
  const match = shopFilters.find((f) => f.id === value);
  return match ? match.id : "all";
}

/** Reads ?category=, ?sort= and ?q= from the URL and renders the shop. */
export function ShopBrowser() {
  const params = useSearchParams();
  const sortParam = params.get("sort");

  return (
    <ShopView
      category={parseCategory(params.get("category"))}
      sort={isSortKey(sortParam) ? sortParam : "featured"}
      query={(params.get("q") ?? "").trim().slice(0, 80)}
    />
  );
}
