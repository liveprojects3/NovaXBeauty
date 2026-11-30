import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Container } from "@/components/ui/Container";

export interface InfoSection {
  heading: string;
  body: ReactNode[];
}

interface InfoPageProps {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  sections: InfoSection[];
  /** Shown above the content; used to flag placeholder legal copy. */
  notice?: string;
  children?: ReactNode;
}

/** Calm, readable long-form layout for policy and support pages. */
export function InfoPage({
  eyebrow,
  title,
  intro,
  sections,
  notice,
  children,
}: InfoPageProps) {
  return (
    <Container className="pb-[clamp(4.5rem,9vw,9rem)] pt-14 sm:pt-20 lg:pt-24">
      <header className="grid gap-8 border-b hairline pb-12 lg:grid-cols-12 lg:pb-16">
        <div className="lg:col-span-8">
          <p className="eyebrow mb-6 text-slate">{eyebrow}</p>
          <h1 className="display-lg">{title}</h1>
        </div>
        <p className="lead text-slate lg:col-span-4 lg:pb-2 lg:pt-14">{intro}</p>
      </header>

      {notice && (
        <p
          role="note"
          className="mt-10 flex max-w-3xl gap-3 rounded-card border border-ink/25 bg-ink/[0.04] p-4 text-sm leading-relaxed text-slate"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ink" strokeWidth={1.75} />
          {notice}
        </p>
      )}

      <div className="mt-4 lg:mt-6">
        {sections.map((section, i) => (
          <section
            key={section.heading}
            className="grid gap-5 border-b hairline py-10 lg:grid-cols-12 lg:gap-8 lg:py-14"
          >
            <h2 className="flex items-baseline gap-4 lg:col-span-4">
              <span className="eyebrow text-slate">0{i + 1}</span>
              <span className="display-sm">{section.heading}</span>
            </h2>
            <div className="space-y-4 text-base leading-[1.75] text-slate lg:col-span-7 lg:col-start-6">
              {section.body.map((paragraph, j) => (
                <p key={j}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {children}
    </Container>
  );
}

export const PLACEHOLDER_LEGAL_NOTICE =
  "Placeholder copy for a demo storefront. Replace with reviewed legal text before launching a real store.";
