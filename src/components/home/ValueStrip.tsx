import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

const points = [
  { title: "Free U.S. shipping", text: `On orders over $${siteConfig.shipping.freeThreshold}` },
  { title: "30-day returns", text: "On unopened items" },
  { title: "Six formulas", text: "One simple routine" },
  { title: "Clear ingredients", text: "Plain-language lists" },
];

/** A quiet row of reassurances: small type, hairlines, lots of air. */
export function ValueStrip() {
  return (
    <section aria-label="Why NovaXBeauty">
      <Container className="pt-10 sm:pt-12">
        <ul className="grid grid-cols-2 border-y hairline lg:grid-cols-4">
          {points.map((point, i) => (
            <li
              key={point.title}
              className={
                "px-1 py-6 sm:px-6 sm:py-7 " +
                (i % 2 === 1 ? "border-l hairline " : "") +
                (i >= 2 ? "border-t hairline lg:border-t-0 " : "") +
                (i > 0 ? "lg:border-l" : "")
              }
            >
              <p className="text-base font-bold tracking-[-0.01em]">{point.title}</p>
              <p className="mt-1 text-sm text-slate">{point.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
