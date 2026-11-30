import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

const principles = [
  {
    title: "Considered formulas",
    text: "One clear job per product and a short list of key ingredients chosen for it.",
  },
  {
    title: "Simple routines",
    text: "Cleanse, treat, moisturize, protect. Four steps or fewer is a routine you will keep.",
  },
  {
    title: "Honest information",
    text: "Plain-language ingredient lists and directions, so you always know what is in the bottle.",
  },
];

/** Inset dark panel: an image on one side, a calm statement on the other. */
export function BrandPhilosophy() {
  return (
    <section aria-labelledby="philosophy-heading" className="px-[var(--gutter)]">
      <div className="on-dark overflow-hidden rounded-panel bg-ink text-canvas">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[24rem] lg:col-span-5 lg:min-h-[42rem]">
            <Image
              src="/images/brand/brand-texture-editorial.webp"
              alt="Macro detail of a smooth cream swatch on a teal surface."
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="reveal flex flex-col justify-between gap-14 p-8 sm:p-12 lg:col-span-7 lg:p-16 xl:p-20">
            <div>
              <p className="eyebrow mb-6 text-teal">Our philosophy</p>
              <h2 id="philosophy-heading" className="display-lg">
                Less noise.
                <br />
                <span className="accent">More intention.</span>
              </h2>
              <p className="lead mt-7 max-w-[34rem] text-canvas/80">
                A routine should be easy to understand and easy to keep. So we make
                fewer, better formulas, and say plainly what each one does.
              </p>
              <div className="mt-8">
                <ButtonLink href="/pages/our-philosophy" variant="accent" size="lg" arrow>
                  Read our philosophy
                </ButtonLink>
              </div>
            </div>

            <ol className="border-t hairline-light">
              {principles.map((item, i) => (
                <li
                  key={item.title}
                  className="grid gap-1 border-b py-5 hairline-light sm:grid-cols-[2.5rem_12rem_1fr] sm:items-baseline sm:gap-5"
                >
                  <span className="text-sm font-bold text-teal">0{i + 1}</span>
                  <h3 className="text-lg font-bold tracking-[-0.02em]">{item.title}</h3>
                  <p className="text-[15px] leading-relaxed text-canvas/70">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
