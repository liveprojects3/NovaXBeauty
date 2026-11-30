import { ProductGrid } from "@/components/products/ProductGrid";
import { TextLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getRelatedProducts } from "@/data/products";

export function RelatedProducts({ slug }: { slug: string }) {
  const related = getRelatedProducts(slug, 4);

  return (
    <section aria-labelledby="related-heading" className="section-y">
      <Container>
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <SectionHeading
            id="related-heading"
            eyebrow="Complete the routine"
            title={
              <>
                You may also <span className="accent">like.</span>
              </>
            }
            size="md"
          />
          <TextLink href="/shop">Shop all skincare</TextLink>
        </div>
        <div className="reveal">
          <ProductGrid products={related} columns={4} />
        </div>
      </Container>
    </section>
  );
}
