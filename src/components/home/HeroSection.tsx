import { getImageProps } from "next/image";
import { ButtonLink, TextLink } from "@/components/ui/Button";

const HERO_ALT =
  "NovaXBeauty cleanser, serums, moisturizer and sunscreen on a stone ledge in soft window light.";

/**
 * One inset, rounded image panel with the header floating over it.
 * Desktop and mobile use different crops of the scene (art direction via
 * <picture>). From md up the copy sits in the calm left side of the photo;
 * on phones it sits underneath the image inside the same rounded card.
 */
export function HeroSection() {
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    alt: HERO_ALT,
    width: 2400,
    height: 1400,
    sizes: "100vw",
    src: "/images/brand/home-hero-desktop-nx.webp",
    loading: "eager",
    fetchPriority: "high",
  });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({
    alt: HERO_ALT,
    width: 1200,
    height: 1315,
    sizes: "100vw",
    src: "/images/brand/home-hero-mobile-nx.webp",
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <section aria-labelledby="hero-heading" className="px-[var(--gutter)]">
      <div className="relative isolate overflow-hidden rounded-panel bg-aqua text-ink lg:h-[calc(100svh-var(--announce-h))] lg:max-h-[58rem] lg:min-h-[36rem]">
        <div className="relative lg:absolute lg:inset-0 lg:-z-10">
          <picture className="block lg:h-full">
            <source media="(min-width: 1024px)" srcSet={desktopSrcSet} sizes="100vw" />
            <source srcSet={mobileSrcSet} sizes="100vw" />
            {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
            <img
              {...imgProps}
              className="block h-auto w-full object-cover lg:h-full"
              style={{ color: "transparent" }}
            />
          </picture>
          {/* Phones: blend the photo into the card colour under it. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-b from-transparent to-aqua lg:hidden"
          />
        </div>

        <div className="relative px-6 pb-9 pt-1 sm:px-10 sm:pb-12 lg:absolute lg:inset-x-0 lg:bottom-0 lg:px-12 lg:pb-12 lg:pt-0 xl:px-16 xl:pb-16">
          <h1
            id="hero-heading"
            className="max-w-[12ch] text-[clamp(2.75rem,8vw,4.75rem)] font-extrabold lg:max-w-[9.5ch] lg:text-[clamp(2.5rem,4.6vw,5.25rem)] xl:max-w-[12ch] leading-[0.98] tracking-[-0.045em] text-balance"
          >
            Good skin starts with the essentials.
          </h1>
          <p className="mt-5 max-w-[22rem] text-lg lg:max-w-[17rem] xl:max-w-[22rem] font-medium leading-snug text-ink/75">
            Six considered formulas for a simple daily routine.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <ButtonLink href="/shop" size="lg" arrow>
              Shop Skincare
            </ButtonLink>
            <TextLink href="/pages/our-philosophy">Our philosophy</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
