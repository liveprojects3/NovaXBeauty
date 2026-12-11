import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NovaXBeauty handles information on this website and on its secure payment page.",
  alternates: { canonical: "/pages/privacy-policy" },
};

const mail = (
  <a
    href={`mailto:${siteConfig.supportEmail}`}
    className="font-bold text-ink underline underline-offset-4"
  >
    {siteConfig.supportEmail}
  </a>
);

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title={
        <>
          Privacy <span className="accent">policy.</span>
        </>
      }
      intro="What NovaXBeauty collects when you browse novaxbeauty.store or pay on our secure payment page, why, and the choices you have. Last updated December 11, 2026."
      sections={[
        {
          heading: "Who we are",
          body: [
            `${siteConfig.name} (“we”, “us”) operates ${siteConfig.domain}. This policy covers two things: this website, and the secure payment page at ${siteConfig.domain}/pay, which we operate to collect card payments for orders placed with an online shop (the “Shop”). The Shop is named on the payment page every time you use it.`,
            "The Shop, not NovaXBeauty, takes your order, holds your delivery address and contact details, and fulfils the order. Its own privacy policy governs that information.",
          ],
        },
        {
          heading: "Browsing this website",
          body: [
            "We do not use advertising trackers on this website. To remember your shopping bag and the products you recently viewed between visits, we use your browser’s local storage. You can clear this at any time by emptying your bag or clearing site data in your browser settings.",
            "Like most websites, our hosting provider automatically records technical details of each request, such as IP address, browser type, pages requested and time. We use these logs only to keep the site secure and working, and they are kept for a limited period.",
          ],
        },
        {
          heading: "Paying on our payment page",
          body: [
            "When you are sent to our payment page from the Shop, we process the payment through Stripe, Inc. Your card number, expiry date and security code are entered into fields provided by Stripe and go directly to Stripe. They never pass through or are stored on our servers.",
            "For each payment we receive and keep, through Stripe and our own records, the Shop’s order reference and order number, the amount and currency, the payment status, and the email address the Shop supplied for your receipt. We do not receive your delivery address or the list of items you ordered.",
            "Stripe may also collect device and browser information, and use cookies or similar technologies, to process the payment and to detect and prevent fraud. Stripe handles that information under its own privacy policy, available at stripe.com/privacy.",
          ],
        },
        {
          heading: "How we use information",
          body: [
            "We use payment information to complete and confirm your payment, to tell the Shop whether the payment succeeded, failed or was refunded so it can update your order, to handle refunds and disputes, to prevent fraud and misuse, and to meet legal, tax and accounting obligations.",
            "If you write to us, we use your message and email address to reply and to keep a record of the conversation. We do not sell your information and we do not use it for advertising.",
          ],
        },
        {
          heading: "Who we share it with",
          body: [
            "We share information only as needed to run the service: with Stripe, which processes the payment; with the Shop, which receives the outcome of your payment; with our hosting and infrastructure providers, who process data on our behalf; and with authorities, banks or card networks where the law requires it or to deal with fraud or a dispute.",
          ],
        },
        {
          heading: "How long we keep it",
          body: [
            "Payment records are kept for as long as Stripe and the law require us to keep them, which is generally several years for tax, accounting and chargeback purposes. Server logs are kept for a short period. Emails to us are kept for as long as needed to deal with your request.",
          ],
        },
        {
          heading: "Security",
          body: [
            "The site is served over an encrypted connection, payment details are handled by Stripe, and access to our payment systems is restricted by secret keys. No system is completely secure, so we cannot guarantee absolute security, but we take reasonable measures to protect the information we hold.",
          ],
        },
        {
          heading: "Your choices and rights",
          body: [
            <>
              You can ask us what information we hold about you, and ask us to correct or delete it, by
              writing to {mail}. We will act on a request unless we need to keep the information to meet a
              legal obligation or to deal with a payment dispute. Depending on where you live, including
              California and other U.S. states with privacy laws, you may have further rights over your
              personal information, and we will not treat you differently for using them.
            </>,
            "For anything the Shop holds, such as your delivery details or marketing preferences, please contact the Shop directly.",
          ],
        },
        {
          heading: "Children",
          body: [
            "This website and payment page are not directed to children under 13, and we do not knowingly collect information from them.",
          ],
        },
        {
          heading: "Changes and contact",
          body: [
            <>
              If we change this policy, we will post the new version here with a new date. Privacy
              questions can be sent to {mail}.
            </>,
          ],
        },
      ]}
    />
  );
}
