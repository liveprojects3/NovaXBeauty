import type { Metadata } from "next";
import { InfoPage, PLACEHOLDER_LEGAL_NOTICE } from "@/components/ui/InfoPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NovaXBeauty handles information on this website.",
  alternates: { canonical: "/pages/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title={
        <>
          Privacy <span className="accent">policy.</span>
        </>
      }
      intro="A short, plain-language overview of what this website does, and does not, do with your information."
      notice={PLACEHOLDER_LEGAL_NOTICE}
      sections={[
        {
          heading: "What this demo stores",
          body: [
            "This storefront is a demonstration. It has no backend, database or user accounts. Your shopping bag and recently viewed products are saved only in your own browser using local storage, and are never sent to a server.",
            "The newsletter form validates what you type but does not store or transmit it.",
          ],
        },
        {
          heading: "When a real store goes live",
          body: [
            "A live store would need to describe the information it collects at checkout, how it is used to fulfil orders and provide support, which service providers process it, and how long it is kept.",
            "It would also explain how customers can access, correct or delete their information, and how marketing preferences can be changed at any time.",
          ],
        },
        {
          heading: "Cookies and analytics",
          body: [
            "This demo does not set tracking cookies or load third-party analytics. If analytics or advertising tools are added later, this section should be updated to explain them.",
          ],
        },
        {
          heading: "Contact",
          body: [
            <>
              Privacy questions can be sent to{" "}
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
