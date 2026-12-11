import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply when you use the NovaXBeauty website and its secure payment page.",
  alternates: { canonical: "/pages/terms" },
};

const mail = (
  <a
    href={`mailto:${siteConfig.supportEmail}`}
    className="font-bold text-ink underline underline-offset-4"
  >
    {siteConfig.supportEmail}
  </a>
);

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title={
        <>
          Terms of <span className="accent">service.</span>
        </>
      }
      intro="The terms for using novaxbeauty.store and our secure payment page. By using either, you agree to them. Last updated December 11, 2026."
      sections={[
        {
          heading: "About these terms",
          body: [
            `These terms are between you and ${siteConfig.name} (“we”, “us”), the operator of ${siteConfig.domain}. They cover browsing this website and paying on the secure payment page at ${siteConfig.domain}/pay. If you do not agree, please do not use them.`,
            "You must be at least 18, or have the permission of a parent or guardian, to make a payment.",
          ],
        },
        {
          heading: "Browsing the website",
          body: [
            "This website presents our skincare range, ingredient information and support pages.",
            "We try to keep product descriptions, ingredient lists, prices and availability accurate, but we do not guarantee that they are complete or error-free, and we may correct or change them at any time.",
          ],
        },
        {
          heading: "Orders and the secure payment page",
          body: [
            "Orders are placed with an online shop (the “Shop”) that sells the products and fulfils your order. When you check out, you are sent to our payment page, which names the Shop, your order number and the total before you enter any card details.",
            "We operate the payment page only to collect payment for the Shop’s order. The sale is between you and the Shop. The Shop is responsible for the products, their description and pricing, delivery, returns and customer service, and its own terms, shipping policy and refund policy apply to your order.",
            "Payments are processed by Stripe, Inc., and your use of the payment page is also subject to Stripe’s terms. Payments are in U.S. dollars. By paying, you confirm that you are authorised to use the card or payment method and that the details you provide are accurate.",
          ],
        },
        {
          heading: "Refunds and payment problems",
          body: [
            "Refunds for an order are decided by the Shop under its own refund policy and are returned to the original payment method. Banks usually take 5 to 10 business days to show a refund.",
            <>
              If a payment fails, you are charged twice, or you do not recognise a charge, write to {mail} with
              your order number and we will look into it with the Shop and Stripe. Please contact us before
              starting a dispute with your bank so we can resolve it faster.
            </>,
          ],
        },
        {
          heading: "Product information and your skin",
          body: [
            "Information on this website, including ingredient explanations and routines, is general and educational. It is not medical advice and is not a substitute for advice from a dermatologist or doctor. Skincare results vary from person to person.",
            "Check the full ingredient list before use. Patch test new products, stop using a product that irritates your skin, and seek medical advice if you have a skin condition, allergies, are pregnant or are unsure whether a product is suitable for you.",
          ],
        },
        {
          heading: "Acceptable use",
          body: [
            "You agree not to misuse the website or payment page. This includes attempting to disrupt or gain unauthorised access to them or their systems, using automated means to scrape them or to test stolen cards or payment details, submitting false information, or using them for anything unlawful.",
            "We may block access or cancel a payment we reasonably believe is fraudulent or in breach of these terms.",
          ],
        },
        {
          heading: "Intellectual property",
          body: [
            "The NovaXBeauty name, logo, text, images, product photography and design of this website belong to us or our licensors. You may view and print pages for your personal, non-commercial use. You may not copy, reproduce or reuse them for any other purpose without our written permission.",
          ],
        },
        {
          heading: "Disclaimers and liability",
          body: [
            "The website and payment page are provided “as is” and “as available”. We do not promise that they will be uninterrupted or free of errors, and to the fullest extent permitted by law we exclude all warranties not set out in these terms.",
            "To the fullest extent permitted by law, we are not liable for any indirect, incidental or consequential loss arising from your use of the website or payment page, and our total liability for any claim relating to a payment is limited to the amount of that payment. Nothing in these terms excludes liability that cannot be excluded by law, and your statutory consumer rights are not affected.",
          ],
        },
        {
          heading: "Changes, law and contact",
          body: [
            "We may update these terms from time to time. The version on this page, with its date, is the one that applies when you use the website or pay. If any part of these terms is found to be unenforceable, the rest stays in effect. These terms are governed by the laws of the United States and of the U.S. state in which we are established, and the courts there have jurisdiction, unless your local consumer law gives you the right to bring a claim elsewhere.",
            <>Questions about these terms can be sent to {mail}.</>,
          ],
        },
      ]}
    />
  );
}
