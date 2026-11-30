import type { Metadata } from "next";
import { InfoPage, PLACEHOLDER_LEGAL_NOTICE } from "@/components/ui/InfoPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "Shipping rates, delivery times and our returns policy for NovaXBeauty orders in the United States.",
  alternates: { canonical: "/pages/shipping-returns" },
};

export default function ShippingReturnsPage() {
  const { freeThreshold, flatRate, handlingTime, region } = siteConfig.shipping;

  return (
    <InfoPage
      eyebrow="Support"
      title={
        <>
          Shipping &amp; <span className="accent">returns.</span>
        </>
      }
      intro="Straightforward delivery and an easy return window, so trying something new carries no pressure."
      notice={PLACEHOLDER_LEGAL_NOTICE}
      sections={[
        {
          heading: "Shipping",
          body: [
            `We currently ship within the ${region}. Standard shipping is free on orders over $${freeThreshold}; orders below that ship for a flat $${flatRate}.00.`,
            `${handlingTime}. You will receive a tracking number by email as soon as your order is on its way. Delivery typically takes 3–5 business days after dispatch.`,
          ],
        },
        {
          heading: "Returns",
          body: [
            "If you are not happy with a product, you can return it within 30 days of delivery. Unopened items are eligible for a full refund to your original payment method.",
            "To start a return, contact our support team with your order number. We will send you the return instructions.",
          ],
        },
        {
          heading: "Damaged or incorrect items",
          body: [
            "If something arrives damaged, or you receive the wrong item, let us know within 14 days with a photo and your order number and we will make it right.",
          ],
        },
        {
          heading: "Questions",
          body: [
            <>
              Reach us any time at{" "}
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="font-bold text-ink underline underline-offset-4"
              >
                {siteConfig.supportEmail}
              </a>
              .
            </>,
          ],
        },
      ]}
    />
  );
}
