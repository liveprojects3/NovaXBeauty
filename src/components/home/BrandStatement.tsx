import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

/** Inset campaign panel: one calm photograph and one line, set at the bottom left. */
export function BrandStatement() {
  return (
    <section aria-labelledby="statement-heading" className="mt-3 px-[var(--gutter)]">
      <div className="on-dark relative isolate flex min-h-[34rem] items-end overflow-hidden rounded-panel bg-ink text-canvas sm:min-h-[42rem] lg:min-h-[48rem]">
        <Image
          src="/images/brand/daily-ritual-nx.webp"
          alt="A calm morning ritual: a serum bottle on a glass shelf by a window, with a smooth stone."
          fill
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(34_50_58/0.78)_0%,rgb(34_50_58/0.35)_42%,rgb(34_50_58/0)_72%)] md:bg-[linear-gradient(90deg,rgb(34_50_58/0.7)_0%,rgb(34_50_58/0.3)_42%,rgb(34_50_58/0)_70%)]"
        />

        <div className="w-full p-8 sm:p-12 lg:p-16">
          <p className="eyebrow mb-5 text-teal">A quieter kind of skincare</p>
          <h2 id="statement-heading" className="display-lg max-w-[11ch]">
            Skincare that gets <span className="accent">out of the way.</span>
          </h2>
          <p className="lead mt-6 max-w-sm text-canvas/85">{siteConfig.supportingLine}</p>
          <div className="mt-8">
            <ButtonLink href="/shop" variant="light" size="lg" arrow>
              Shop the essentials
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
