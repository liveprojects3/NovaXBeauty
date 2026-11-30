import type { Metadata } from "next";
import { Accordion } from "@/components/ui/Accordion";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Get in touch with the NovaXBeauty team and find answers to common questions about orders, shipping and routines.",
  alternates: { canonical: "/pages/contact" },
};

const faqs = [
  {
    id: "order",
    title: "Where is my order?",
    content:
      "Once an order ships you receive a tracking link by email. Orders typically arrive 3–5 business days after dispatch. This demo does not process real orders.",
  },
  {
    id: "routine",
    title: "Where should I start?",
    content:
      "Begin with the daily four: Pure Balance Gel Cleanser, Cloudburst Hydrating Serum, Barrier Repair Moisturizer and Daily Veil SPF 50. Add a treatment in the evening when you are ready.",
  },
  {
    id: "returns",
    title: "Can I return a product?",
    content:
      "Unopened items can be returned within 30 days of delivery. See the shipping and returns page for the details.",
  },
  {
    id: "skin",
    title: "How do I know which products suit my skin?",
    content:
      "Every product page lists the skin types it is designed for, along with the key ingredients and full ingredient list. If you have a skin condition or concerns, speak with a dermatologist.",
  },
];

export default function ContactPage() {
  return (
    <Container className="pb-[clamp(4.5rem,9vw,9rem)] pt-14 sm:pt-20 lg:pt-24">
      <header className="grid gap-8 border-b hairline pb-12 lg:grid-cols-12 lg:pb-16">
        <div className="lg:col-span-8">
          <p className="eyebrow mb-6 text-slate">Support</p>
          <h1 className="display-lg">
            We&rsquo;re here <span className="accent">to help.</span>
          </h1>
        </div>
        <p className="lead text-slate lg:col-span-4 lg:pb-2 lg:pt-14">
          Questions about a product, an order or building a routine? Write to us and
          we will get back to you.
        </p>
      </header>

      <div className="grid gap-14 pt-12 lg:grid-cols-12 lg:gap-8 lg:pt-16">
        <div className="lg:col-span-4">
          <h2 className="eyebrow mb-5 text-slate">Email</h2>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="display-sm underline decoration-ink/25 underline-offset-8 transition-colors hover:decoration-ink"
          >
            {siteConfig.supportEmail}
          </a>
          <p className="mt-6 max-w-xs text-base leading-relaxed text-slate">
            Demo address: replace it in <span className="font-bold">src/config/site.ts</span>{" "}
            once a real inbox exists.
          </p>
          <div className="mt-8">
            <ButtonLink href="/pages/shipping-returns" variant="secondary" size="sm">
              Shipping &amp; returns
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <h2 className="eyebrow mb-5 text-slate">Common questions</h2>
          <Accordion items={faqs} name="faq" defaultOpen="order" />
        </div>
      </div>
    </Container>
  );
}
