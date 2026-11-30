import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";
import { getIngredientBySlugs } from "@/data/ingredients";
import { getProductBySlug } from "@/data/products";

export const metadata: Metadata = {
  title: "Our Philosophy",
  description:
    "NovaXBeauty is built on a simple idea: skincare should be easy to understand and easy to keep. Learn how we think about formulas, routines and ingredient transparency.",
  alternates: { canonical: "/pages/our-philosophy" },
  openGraph: {
    title: `Our Philosophy | ${siteConfig.name}`,
    description:
      "Fewer, better formulas. Clear ingredient lists. A routine you can keep.",
    url: "/pages/our-philosophy",
  },
};

const beliefs = [
  {
    title: "Consistency over complexity",
    text: "Skin responds to what you do every day, not to what you tried once. A routine that is simple enough to repeat will always outperform an elaborate one you abandon.",
  },
  {
    title: "One job per formula",
    text: "Every product exists to do one thing well. When you know what each step is for, you can build a routine, and change it, with confidence.",
  },
  {
    title: "Say what is inside",
    text: "Key ingredients are named and explained in plain language. Full lists sit on every product page, so you never have to guess.",
  },
];

const approach = [
  {
    title: "Start with the job",
    text: "We begin with what skin needs: cleansing, hydration, comfort, tone, protection. Each formula is built around a single purpose.",
  },
  {
    title: "Choose with intent",
    text: "Key ingredients are chosen because they do that job well and work with the rest of the range, not to make the label longer.",
  },
  {
    title: "Keep the list short",
    text: "Fewer ingredients mean fewer unknowns. Supporting ingredients are there to make the formula stable, pleasant and easy to use.",
  },
  {
    title: "Design for daily use",
    text: "Textures are made to layer. Light serums sit under comfortable creams, and everything finishes ready for sunscreen.",
  },
];

export default function PhilosophyPage() {
  const sample = getProductBySlug("cloudburst-hydrating-serum");
  const sampleKey = sample ? getIngredientBySlugs(sample.keyIngredients) : [];

  return (
    <>
      {/* 1. Brand introduction */}
      <section aria-labelledby="philosophy-title" className="bg-canvas pb-[clamp(4.5rem,9vw,9rem)] pt-12 sm:pt-16 lg:pt-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between gap-14 lg:col-span-7">
              <div>
                <p className="eyebrow mb-7 ">
                  Our philosophy
                </p>
                <h1 id="philosophy-title" className="display-xl">
                  Skincare, <span className="accent">without the noise.</span>
                </h1>
              </div>
              <div className="max-w-[40rem]">
                <p className="lead text-slate">
                  NovaXBeauty makes a small range of everyday skincare for people who
                  would rather spend less time deciding and more time getting on with
                  their day.
                </p>
                <p className="mt-5 text-lg font-bold leading-relaxed">
                  We are a young brand with a clear point of view: good skincare should
                  be thoughtful, honest and easy to keep.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-square overflow-hidden rounded-card bg-mint">
                <Image
                  src="/images/brand/about-editorial-nx.webp"
                  alt="A NovaXBeauty Cloudburst serum bottle resting on a glass ledge beside a smooth stone."
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Philosophy */}
      <section aria-labelledby="beliefs-heading" className="px-[var(--gutter)]">
        <div className="rounded-panel bg-mint p-6 sm:p-12 lg:p-16 xl:p-20">
          <div className="reveal grid gap-10 lg:grid-cols-12">
            <p className="eyebrow lg:col-span-3 lg:pt-4">
              The philosophy
            </p>
            <h2 id="beliefs-heading" className="display-lg lg:col-span-9">
              We believe good skin comes from{" "}
              <span className="accent">consistency, not complexity.</span>
            </h2>
          </div>
          <ol className="reveal mt-16 grid border-t-2 border-ink md:grid-cols-3 lg:mt-24">
            {beliefs.map((item, i) => (
              <li
                key={item.title}
                className="border-b-2 border-ink/20 py-9 md:border-b-0 md:border-l-2 md:px-8 md:first:border-l-0 md:first:pl-0 lg:px-12 lg:first:pl-0"
              >
                <p className="text-5xl font-extrabold tracking-[-0.05em] text-teal">0{i + 1}</p>
                <h3 className="display-sm mt-5">{item.title}</h3>
                <p className="mt-4 text-lg leading-relaxed text-ink/80">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Thoughtful skincare */}
      <section aria-labelledby="thoughtful-heading" className="bg-canvas">
        <div className="reveal relative mx-[var(--gutter)] mt-[clamp(4rem,8vw,8.5rem)] aspect-[2/1] overflow-hidden rounded-panel bg-mint lg:aspect-[21/9]">
          <Image
            src="/images/products/range-banner-nx.webp"
            alt="The complete NovaXBeauty range lined up on a surface."
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Container className="section-y">
          <div className="reveal grid gap-8 lg:grid-cols-12 lg:gap-10">
            <SectionHeading
              id="thoughtful-heading"
              eyebrow="Thoughtful skincare"
              title={
                <>
                  A routine you can <span className="accent">actually keep.</span>
                </>
              }
              size="lg"
              className="lg:col-span-7"
            />
            <div className="space-y-5 text-lg font-bold leading-relaxed text-ink/80 lg:col-span-4 lg:col-start-9">
              <p>
                Cleanse, hydrate, moisturize, protect. That is the morning. In the
                evening, cleanse, treat, moisturize and recover. Four steps at most,
                with a product for each.
              </p>
              <p>
                We design the range as a system: textures that layer, directions that
                are easy to follow and prices that make the whole routine realistic,
                not aspirational.
              </p>
              <TextLink href="/shop">Shop the range</TextLink>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Formulation approach */}
      <section aria-labelledby="approach-heading" className="px-[var(--gutter)]">
        <div className="on-dark overflow-hidden rounded-panel bg-ink text-canvas">
        <div className="reveal px-6 pb-4 pt-12 sm:px-10 sm:pt-16 lg:px-16 lg:pt-20">
          <p className="eyebrow mb-6 text-teal">
            Formulation approach
          </p>
          <h2 id="approach-heading" className="display-lg max-w-[16ch]">
            Built backwards from <span className="accent">the job.</span>
          </h2>
        </div>
        <ol className="reveal mt-12 grid border-t-2 hairline-light sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {approach.map((item, i) => (
            <li
              key={item.title}
              className="border-b-2 px-6 py-10 hairline-light sm:px-10 lg:border-b-0 lg:border-l-2 lg:py-14 lg:first:border-l-0 sm:[&:nth-child(even)]:border-l-2 lg:[&:nth-child(even)]:border-l-2"
            >
              <p className="text-6xl font-extrabold tracking-[-0.05em] text-teal">0{i + 1}</p>
              <h3 className="display-sm mt-6">{item.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-canvas/75">{item.text}</p>
            </li>
          ))}
        </ol>
        </div>
      </section>

      {/* 5. Ingredient transparency */}
      <section aria-labelledby="transparency-heading" className="bg-canvas section-y">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="reveal lg:col-span-6">
              <SectionHeading
                id="transparency-heading"
                eyebrow="Ingredient transparency"
                title={
                  <>
                    Nothing to <span className="accent">decode.</span>
                  </>
                }
                size="lg"
              />
              <p className="lead mt-8 max-w-xl text-slate">
                Every product page names its key ingredients, explains what each one
                does and lists the full formula. Our ingredient guide goes deeper, in
                plain language and without medical claims.
              </p>
              <div className="mt-9">
                <ButtonLink href="/pages/ingredients" size="lg" arrow>
                  Read the ingredient guide
                </ButtonLink>
              </div>
            </div>

            {sample && (
              <div className="reveal lg:col-span-6">
                <div className="rounded-card bg-aqua p-6 sm:p-10">
                  <p className="eyebrow">How every product is labelled</p>
                  <h3 className="display-sm mt-4">{sample.name}</h3>
                  <dl className="mt-8 divide-y-2 divide-ink/15 border-t-2 border-ink">
                    {sampleKey.map((ingredient) => (
                      <div
                        key={ingredient.slug}
                        className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
                      >
                        <dt className="text-lg font-extrabold">{ingredient.name}</dt>
                        <dd className="text-base font-bold text-ink/75">{ingredient.summary}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-2 border-t-2 border-ink pt-5 text-base leading-relaxed text-ink/80">
                    <span className="font-extrabold text-ink">Full list: </span>
                    {sample.fullIngredients.join(", ")}.
                  </p>
                  <p className="mt-3 text-sm font-bold text-ink/60">
                    Illustrative example from the demo catalogue.
                  </p>
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* 6. Closing statement */}
      <section aria-labelledby="closing-heading" className="px-[var(--gutter)] pb-3">
        <div className="on-teal rounded-panel bg-teal px-6 py-16 text-ink sm:px-12 sm:py-24 lg:px-16 lg:py-32">
        <p className="eyebrow mb-8 ">
          In short
        </p>
        <h2 id="closing-heading" className="display-xl max-w-[10ch]">
          Thoughtful formulas. <span className="accent">Better skin days.</span>
        </h2>
        <div className="mt-12">
          <ButtonLink href="/shop" size="lg" arrow>
            Shop skincare
          </ButtonLink>
        </div>
        <p className="mt-10 max-w-xl text-sm font-bold text-ink/70">
          NovaXBeauty is a demonstration storefront. Products and formulations are
          illustrative.
        </p>
        </div>
      </section>
    </>
  );
}

