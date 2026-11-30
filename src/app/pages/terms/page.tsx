import type { Metadata } from "next";
import { InfoPage, PLACEHOLDER_LEGAL_NOTICE } from "@/components/ui/InfoPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use the NovaXBeauty website.",
  alternates: { canonical: "/pages/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title={
        <>
          Terms of <span className="accent">service.</span>
        </>
      }
      intro="The basic terms for browsing and using this website."
      notice={PLACEHOLDER_LEGAL_NOTICE}
      sections={[
        {
          heading: "Demonstration website",
          body: [
            "This website demonstrates a skincare storefront. Products, formulations, prices and policies shown here are illustrative. No payments are processed and no orders are placed or fulfilled.",
          ],
        },
        {
          heading: "Product information",
          body: [
            "Product descriptions, ingredients and directions are provided for demonstration. They are not verified commercial product data. Nothing on this site is medical advice, and skincare results vary from person to person.",
          ],
        },
        {
          heading: "Use of the site",
          body: [
            "You may browse this site for personal, non-commercial purposes. Please do not attempt to disrupt the site or copy its content or design without permission.",
          ],
        },
        {
          heading: "Changes",
          body: [
            "These terms are placeholders and will be replaced with reviewed terms before any real store is launched.",
          ],
        },
      ]}
    />
  );
}
