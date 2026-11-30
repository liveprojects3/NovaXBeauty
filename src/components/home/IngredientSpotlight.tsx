import Image from "next/image";
import Link from "next/link";
import { TextLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getIngredientBySlugs, ingredientGroups } from "@/data/ingredients";

/** Three ingredient jobs on the open canvas: a straight grid, image first, copy second. */
export function IngredientSpotlight() {
  return (
    <section aria-labelledby="ingredients-heading" className="section-y">
      <Container>
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
          <SectionHeading
            id="ingredients-heading"
            eyebrow="Ingredient spotlight"
            title={
              <>
                Ingredients with <span className="accent">a clear job.</span>
              </>
            }
            size="md"
            className="max-w-[40rem]"
          />
          <TextLink href="/pages/ingredients">Explore all ingredients</TextLink>
        </div>

        <div className="grid gap-x-5 gap-y-14 md:grid-cols-3 lg:gap-x-6">
          {ingredientGroups.map((group, i) => {
            const items = getIngredientBySlugs(group.ingredientSlugs);
            return (
              <article key={group.id} className="reveal group/ing">
                <Link
                  href={`/pages/ingredients#${group.id}`}
                  className="relative block aspect-[5/4] overflow-hidden rounded-panel bg-mint sm:aspect-[4/5]"
                  aria-label={`${group.title}: view ingredients`}
                >
                  <Image
                    src={group.image.src}
                    alt={group.image.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-quint)] group-hover/ing:scale-[1.03]"
                  />
                </Link>

                <div className="mt-6">
                  <p className="eyebrow text-slate">0{i + 1}</p>
                  <h3 className="display-sm mt-3">{group.title}</h3>
                  <p className="mt-3 max-w-[28rem] text-base leading-relaxed text-slate">
                    {group.description}
                  </p>
                  <p className="mt-4 text-sm font-bold">
                    {items.map((item) => item.name).join("  ·  ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
