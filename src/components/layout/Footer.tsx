import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass =
  "inline-block py-1.5 text-base font-medium text-canvas/75 transition-colors duration-200 hover:text-teal";

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="eyebrow mb-5 text-teal">{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The page closes in one inset dark panel with an oversized wordmark. */
export function Footer() {
  return (
    <footer className="px-[var(--gutter)] pb-[var(--gutter)] pt-3">
      <div className="on-dark relative overflow-hidden rounded-panel bg-ink text-canvas">
        <div className="px-6 pt-12 sm:px-10 sm:pt-16 lg:px-16 lg:pt-20">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              {/* Light version of the logo (dark lettering flipped), shown directly on the dark panel. */}
              <Link href="/" aria-label="NovaXBeauty, home" className="inline-block">
                <Logo variant="light" className="h-[76px] sm:h-[96px]" />
              </Link>
              <p className="display-md mt-10 max-w-[13ch]">{siteConfig.tagline}</p>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-canvas/65">
                {siteConfig.supportingLine} A small range of everyday skincare, made for a
                routine you can keep.
              </p>
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4 lg:col-span-7"
            >
              <LinkColumn title="Shop" links={siteConfig.shopLinks} />
              <LinkColumn
                title="Brand"
                links={[
                  ...siteConfig.nav.filter((n) => n.href !== "/shop"),
                  { label: "Contact", href: "/pages/contact" },
                ]}
              />
              <LinkColumn
                title="Support"
                links={[
                  { label: "Shipping & returns", href: "/pages/shipping-returns" },
                  { label: "Contact us", href: "/pages/contact" },
                  { label: "Your bag", href: "/cart" },
                ]}
              />
              <div>
                <h2 className="eyebrow mb-5 text-teal">Follow</h2>
                <ul>
                  {siteConfig.social.map((item) => (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <span
                          aria-disabled="true"
                          title="Add this link in src/config/site.ts"
                          className="inline-block cursor-default py-1.5 text-base font-medium text-canvas/35"
                        >
                          {item.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>

          <div className="mt-16 flex flex-col gap-4 border-t pt-6 text-sm text-canvas/60 hairline-light sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; <CopyrightYear /> {siteConfig.name}. All rights reserved.
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {siteConfig.legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors duration-200 hover:text-teal"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-canvas/45">
            Demo storefront: products, formulations and prices are illustrative and no
            orders are processed.
          </p>
        </div>

        {/* Oversized wordmark, cropped by the panel edge. */}
        <p
          aria-hidden
          className="mt-10 select-none whitespace-nowrap text-center text-[clamp(2.4rem,11.2vw,16rem)] font-extrabold uppercase leading-[0.72] tracking-[-0.05em] text-teal/20"
        >
          NovaXBeauty
        </p>
      </div>
    </footer>
  );
}
