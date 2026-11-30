import { Container } from "@/components/ui/Container";

/** Shell shown while a product page's URL data resolves. Matches the real layout. */
export function ProductSkeleton() {
  return (
    <Container className="pb-[clamp(3rem,6vw,5rem)] pt-5 sm:pt-7" aria-busy="true">
      <div className="h-6 w-56 rounded-[4px] bg-ink/[0.07]" />
      <div className="mt-6 grid items-start gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-14 xl:gap-20">
        <div className="aspect-[4/5] rounded-card bg-ink/[0.06] lg:col-span-7" />
        <div className="space-y-5 lg:col-span-5">
          <div className="h-3 w-24 rounded-[4px] bg-ink/[0.07]" />
          <div className="h-14 w-4/5 rounded-[4px] bg-ink/[0.07]" />
          <div className="h-6 w-32 rounded-[4px] bg-ink/[0.07]" />
          <div className="h-20 w-full rounded-[4px] bg-ink/[0.05]" />
          <div className="h-14 w-full rounded-control bg-ink/[0.07]" />
        </div>
      </div>
    </Container>
  );
}
