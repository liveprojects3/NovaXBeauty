import { ProductGrid } from "@/components/products/ProductGrid";
import { TextLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFeaturedProducts } from "@/data/products";

export function FeaturedProducts() {
  const products = getFeaturedProducts(4);

  return (
    <section aria-labelledby="featured-heading" className="section-y">
      <Container>
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
          <SectionHeading
            id="featured-heading"
            eyebrow="The daily four"
            title={
              <>
                A routine, reduced to <span className="accent">what matters.</span>
              </>
            }
            size="md"
            className="max-w-[40rem]"
          />
          <TextLink href="/shop">Shop all skincare</TextLink>
        </div>

        <div className="reveal">
          <ProductGrid products={products} columns={4} />
        </div>
      </Container>
    </section>
  );
}
