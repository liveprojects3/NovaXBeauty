import type { MetadataRoute } from "next";

/**
 * The site is noindex/nofollow for now (see src/app/layout.tsx and next.config.ts).
 * Crawling stays allowed on purpose: a crawler has to be able to fetch a page to read
 * its noindex. There is no sitemap while the site is not meant to be indexed.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }] };
}
