import { RoutineTabs, type RoutineView } from "@/components/home/RoutineTabs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getProductBySlug } from "@/data/products";
import { routines } from "@/data/routines";

/** Resolves routine steps into product data on the server, then hands off to the tabs. */
export function RoutineSection() {
  const views: RoutineView[] = routines.map((routine) => {
    const steps = routine.steps.flatMap((step) => {
      const product = getProductBySlug(step.productSlug);
      if (!product) return [];
      return [
        {
          step: step.step,
          label: step.label,
          note: step.note,
          product: {
            slug: product.slug,
            name: product.name,
            size: product.size,
            price: product.price,
            image: product.image,
          },
        },
      ];
    });

    // Total counts each unique product once, matching "add routine to bag".
    const unique = new Map(steps.map((s) => [s.product.slug, s.product.price]));
    const total = Array.from(unique.values()).reduce((sum, price) => sum + price, 0);

    return {
      id: routine.id,
      title: routine.title,
      headline: routine.headline,
      description: routine.description,
      image: routine.image,
      total,
      steps,
    };
  });

  return (
    <section id="routine" aria-labelledby="routine-heading" className="bg-canvas">
      <Container className="pb-10 md:pb-14">
        <div className="reveal flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHeading
            id="routine-heading"
            eyebrow="The routine"
            title={
              <>
                Morning and evening, <span className="accent">made simple.</span>
              </>
            }
            size="md"
            className="max-w-[40rem]"
          />
          <p className="lead max-w-sm text-slate">
            Pick a routine, see what is in it, and add it all in one go.
          </p>
        </div>
      </Container>
      <div className="reveal px-[var(--gutter)]">
        <RoutineTabs routines={views} />
      </div>
    </section>
  );
}
