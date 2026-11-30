import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopBrowser } from "@/components/products/ShopBrowser";
import { ShopView } from "@/components/products/ShopView";
import { Container } from "@/components/ui/Container";
import { getAllProducts } from "@/data/products";
import { siteConfig } from "@/config/site";
import { jsonLdString } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop Skincare",
  description:
    "Shop the NovaXBeauty range: a gel cleanser, hydrating and treatment serums, a barrier moisturizer, SPF 50 and an overnight mask. Thoughtful formulas for a simple routine.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: `Shop Skincare | ${siteConfig.name}`,
    description:
      "Six considered formulas for a simple daily routine. Cleansers, serums, moisturizer, sunscreen and treatments.",
    url: "/shop",
  },
};

export default function ShopPage() {
  const products = getAllProducts();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "NovaXBeauty products",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteConfig.url}/products/${p.slug}`,
      name: p.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(itemListJsonLd) }}
      />

      <Container className="pb-12 pt-14 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <p className="eyebrow mb-6 ">
              Shop
            </p>
            <h1 className="display-lg">
              The essentials, <span className="accent">edited.</span>
            </h1>
          </div>
          <p className="lead text-slate lg:col-span-3 lg:pb-3">
            Six formulas, each with one clear job. Filter by category, or begin with
            the daily four: cleanse, hydrate, moisturize, protect.
          </p>
        </div>
      </Container>

      {/* The default view is rendered on the server as the fallback, so the
          full product list is in the initial HTML before the URL is read. */}
      <Suspense fallback={<ShopView category="all" sort="featured" query="" />}>
        <ShopBrowser />
      </Suspense>
    </>
  );
}
