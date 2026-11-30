import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";
import {
  getIngredientBySlugs,
  ingredientGroups,
  ingredients,
  type IngredientGroup,
} from "@/data/ingredients";
import { getProductsByIngredient } from "@/data/products";

export const metadata: Metadata = {
  title: "Ingredients, Explained",
  description:
    "A plain-language guide to the key ingredients in NovaXBeauty formulas: what each one does, and which products contain it.",
  alternates: { canonical: "/pages/ingredients" },
  openGraph: {
    title: `Ingredients, Explained | ${siteConfig.name}`,
    description:
      "Glycerin, hyaluronic acid, ceramides, niacinamide and more: what they do and where to find them.",
    url: "/pages/ingredients",
  },
};

interface GroupSection {
  id: IngredientGroup;
  title: string;
  tagline: string;
  description: string;
  image?: { src: string; alt: string };
  slugs: string[];
}

/** Groups shown on this page: one per ingredient.group, in display order. */
const order: IngredientGroup[] = ["hydration", "barrier", "renewal", "protection"];

const sections: GroupSection[] = order.map((id) => {
  const info = ingredientGroups.find((g) => g.id === id);
  const slugs = ingredients.filter((i) => i.group === id).map((i) => i.slug);
  if (info) {
    return {
      id,
      title: info.title,
      tagline: info.tagline,
      description: info.description,
      image: info.image,
      slugs,
    };
  }
  return {
    id,
    title: "Protection",
    tagline: "Shield, every morning.",
    description:
      "Mineral filters that sit on the skin to help protect it from UV light. Shown as an illustrative formulation until the final Daily Veil SPF 50 formula is confirmed.",
    slugs,
  };
});

export default function IngredientsPage() {
  const total = ingredients.length;

  return (
    <>
      <section aria-labelledby="ingredients-title" className="pb-[clamp(3.5rem,7vw,6rem)] pt-14 sm:pt-20 lg:pt-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow mb-7 text-slate">Ingredient guide</p>
              <h1 id="ingredients-title" className="display-xl">
                Ingredients, <span className="accent">explained.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-3">
              <p className="lead text-slate">
                {total} ingredients power our formulas. Here is what each one does,
                in plain language, and where you will find it.
              </p>
            </div>
          </div>

          {/* Jump nav */}
          <nav
            aria-label="Ingredient groups"
            className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-card border hairline bg-ink/[0.14] sm:mt-20 md:grid-cols-4"
          >
            {sections.map((section, i) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="group/jump flex items-baseline justify-between gap-4 bg-canvas px-5 py-5 transition-colors duration-300 hover:bg-ink hover:text-canvas sm:px-6"
              >
                <span>
                  <span className="eyebrow block text-slate transition-colors group-hover/jump:text-teal">
                    0{i + 1}
                  </span>
                  <span className="mt-2 block text-2xl font-extrabold tracking-[-0.03em]">
                    {section.title}
                  </span>
                </span>
                <span className="text-sm tabular-nums text-slate transition-colors group-hover/jump:text-canvas/70">
                  {section.slugs.length}
                </span>
              </a>
            ))}
          </nav>
        </Container>
      </section>

      {sections.map((section, i) => {
        const items = getIngredientBySlugs(section.slugs);
        return (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="border-t hairline section-y-sm"
          >
            <Container>
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-20">
                {/* Sticky intro */}
                <div className="lg:col-span-5">
                  <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                    <p className="eyebrow mb-5 text-slate">0{i + 1}</p>
                    <h2 id={`${section.id}-heading`} className="display-lg">
                      {section.title}
                    </h2>
                    <p className="mt-4 text-2xl font-extrabold tracking-[-0.02em] text-slate">
                      {section.tagline}
                    </p>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-slate">
                      {section.description}
                    </p>
                    {section.image && (
                      <div className="relative mt-8 aspect-[5/4] overflow-hidden rounded-card bg-ink/[0.06] sm:aspect-[4/3] lg:aspect-[4/5]">
                        <Image
                          src={section.image.src}
                          alt={section.image.alt}
                          fill
                          sizes="(min-width: 1024px) 38vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Ingredient entries */}
                <ul className="border-t hairline lg:col-span-7">
                  {items.map((ingredient) => {
                    const foundIn = getProductsByIngredient(ingredient.slug);
                    return (
                      <li
                        key={ingredient.slug}
                        id={ingredient.slug}
                        className="scroll-mt-28 border-b hairline py-9 sm:py-11"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                          <h3 className="display-md">{ingredient.name}</h3>
                          <p className="eyebrow text-slate">{ingredient.type}</p>
                          {ingredient.illustrative && (
                            <span className="eyebrow rounded-[4px] border border-ink/30 px-2 py-1 text-[10.5px] text-slate">
                              Illustrative
                            </span>
                          )}
                        </div>

                        <p className="mt-5 text-lg leading-snug">{ingredient.summary}</p>
                        <p className="mt-3 max-w-[38rem] text-base leading-relaxed text-slate">
                          {ingredient.detail}
                        </p>

                        <div className="mt-7">
                          <p className="eyebrow mb-3 text-slate">Found in</p>
                          <ul className="grid gap-2 sm:grid-cols-2">
                            {foundIn.map((product) => (
                              <li key={product.slug}>
                                <Link
                                  href={`/products/${product.slug}`}
                                  className="group/found flex items-center gap-3 rounded-card border hairline p-2 pr-4 transition-colors duration-200 hover:border-ink"
                                >
                                  <span className="relative block aspect-[4/5] w-11 shrink-0 overflow-hidden rounded-[5px] bg-ink/[0.06]">
                                    <Image
                                      src={product.image.src}
                                      alt=""
                                      fill
                                      sizes="44px"
                                      className="object-cover"
                                    />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-bold">
                                      {product.name}
                                    </span>
                                    <span className="block text-[13px] text-slate">
                                      {product.category}
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Container>
          </section>
        );
      })}

      <section className="border-t hairline pb-[clamp(3rem,6vw,5rem)] pt-[clamp(3rem,6vw,5.5rem)]">
        <Container>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="display-md">
                Ready to see them in <span className="accent">a formula?</span>
              </p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate">
                Ingredient information is educational and written without medical
                claims. Formulations in this demo catalogue are illustrative and will
                be confirmed before launch.
              </p>
            </div>
            <div className="lg:col-span-4 lg:col-start-9 lg:flex lg:justify-end">
              <ButtonLink href="/shop" size="lg" arrow>
                Shop skincare
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
