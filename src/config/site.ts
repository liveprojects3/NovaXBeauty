/**
 * Central site configuration for NovaXBeauty.
 * Anything brand-, shipping- or link-related that may change later lives here.
 */

export const siteConfig = {
  name: "NovaXBeauty",
  shortName: "GPS",
  domain: "novaxbeauty.store",
  url: "https://novaxbeauty.store",
  tagline: "Skincare, without the noise.",
  supportingLine: "Thoughtful formulas. Better skin days.",
  description:
    "NovaXBeauty makes a small, considered range of everyday skincare. Clear formulas, honest ingredient lists and a routine you can actually keep.",
  locale: "en_US",
  currency: "USD",
  supportEmail: "hello@novaxbeauty.store",

  /** Shipping rules used by the cart. Illustrative until real rates are set. */
  shipping: {
    freeThreshold: 50,
    flatRate: 5,
    handlingTime: "Ships within 1–2 business days",
    region: "United States",
  },

  /** Hard limit for a single cart line. */
  maxQuantityPerLine: 10,

  announcement: {
    message: "Thoughtful skincare. Delivered to your door.",
    detail: "Free U.S. shipping on orders over $50",
  },

  /** Primary navigation (desktop + mobile). */
  nav: [
    { label: "Shop", href: "/shop" },
    { label: "Our Philosophy", href: "/pages/our-philosophy" },
    { label: "Ingredients", href: "/pages/ingredients" },
  ],

  /** Shop sub-navigation, used by the mobile menu and footer. */
  shopLinks: [
    { label: "All skincare", href: "/shop" },
    { label: "Cleansers", href: "/shop?category=cleansers" },
    { label: "Serums", href: "/shop?category=serums" },
    { label: "Moisturizers", href: "/shop?category=moisturizers" },
    { label: "Sunscreen", href: "/shop?category=sunscreen" },
    { label: "Treatments", href: "/shop?category=treatments" },
  ],

  supportLinks: [
    { label: "Contact", href: "/pages/contact" },
    { label: "Shipping & returns", href: "/pages/shipping-returns" },
    { label: "Track an order", href: "/pages/contact" },
  ],

  legalLinks: [
    { label: "Privacy policy", href: "/pages/privacy-policy" },
    { label: "Terms of service", href: "/pages/terms" },
  ],

  /**
   * Social links are placeholders. Add a real `href` to turn one on;
   * entries without an href render as inactive labels.
   */
  social: [
    { label: "Instagram", href: null as string | null },
    { label: "TikTok", href: null as string | null },
    { label: "Pinterest", href: null as string | null },
    { label: "YouTube", href: null as string | null },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
