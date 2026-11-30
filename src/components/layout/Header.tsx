"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { AccountButton } from "@/components/layout/AccountButton";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";
import { getFeaturedProducts } from "@/data/products";
import { cn, formatPrice } from "@/lib/utils";

/* Scroll position as an external store: no effect + setState needed. */
function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}
const getScrolled = () => window.scrollY > 24;
const getServerScrolled = () => false;

const iconButton =
  "grid size-11 place-items-center rounded-control transition-colors duration-200 hover:bg-ink/[0.07]";
/** One control: a square icon button on phones, a text label from lg up. */
const action =
  "inline-grid size-11 place-items-center rounded-control transition-colors duration-200 hover:bg-ink/[0.07] lg:inline-flex lg:size-auto lg:h-11 lg:px-3 lg:text-[15px] lg:font-bold lg:hover:bg-transparent lg:hover:text-slate";

/**
 * Floating, inset header. On the homepage it is transparent over the hero and
 * turns solid once the page scrolls; everywhere else it is always solid.
 */
export function Header() {
  const pathname = usePathname();
  const { count, openCart } = useCart();
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getServerScrolled);

  /*
   * Overlays remember the path they were opened on, so they close by
   * themselves as soon as the route changes. No effect required.
   */
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [searchPath, setSearchPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  // Mega-menu previews mount on first hover/focus, so they cost nothing until used.
  const [shopMenuReady, setShopMenuReady] = useState(false);
  const searchOpen = searchPath === pathname;

  const isHome = pathname === "/";
  const overlay = isHome && !scrolled;
  const onCartPage = pathname === "/cart";
  const featured = getFeaturedProducts(2);

  // "/" or Cmd/Ctrl+K opens search from anywhere on the site.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (
        ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) ||
        (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey)
      ) {
        event.preventDefault();
        setSearchPath(window.location.pathname);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 px-[var(--gutter)] py-2",
          // On the homepage the hero slides up underneath the header.
          isHome && "-mb-[var(--header-h)]",
        )}
      >
        <div
          className={cn(
            "relative grid h-12 grid-cols-[1fr_auto_1fr] items-center rounded-panel px-3 transition-[background-color,border-color] duration-300 lg:h-[68px] lg:px-7",
            overlay
              ? "border border-transparent bg-transparent"
              : "border border-ink/10 bg-canvas",
          )}
        >
          {/* Left: mobile menu button / desktop navigation */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMenuPath(pathname)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={cn(iconButton, "-ml-2 lg:hidden")}
            >
              <Menu aria-hidden className="size-6" strokeWidth={1.75} />
            </button>

            <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
              {siteConfig.nav.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                const link = (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-11 items-center px-3 text-[15px] font-bold transition-colors duration-200 hover:text-slate",
                      "after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-ink after:transition-transform after:duration-300",
                      active ? "after:scale-x-100" : "after:scale-x-0",
                    )}
                  >
                    {item.label}
                  </Link>
                );

                if (item.href !== "/shop") return <div key={item.href}>{link}</div>;

                // Shop opens a small mega menu on hover or keyboard focus.
                return (
                  <div
                    key={item.href}
                    className="group/shop relative"
                    onPointerEnter={() => setShopMenuReady(true)}
                    onFocus={() => setShopMenuReady(true)}
                  >
                    {link}
                    <div
                      className={cn(
                        "invisible absolute left-0 top-full z-10 pt-3 opacity-0 transition-[opacity,visibility] duration-200",
                        "group-hover/shop:visible group-hover/shop:opacity-100 group-focus-within/shop:visible group-focus-within/shop:opacity-100",
                      )}
                    >
                      <div className="grid w-[46rem] grid-cols-[11rem_1fr_1fr] gap-4 rounded-panel border border-ink/10 bg-canvas p-4">
                        <ul className="py-2">
                          {siteConfig.shopLinks.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                className="block rounded-control px-3 py-2 text-[15px] font-bold transition-colors hover:bg-mint"
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        {shopMenuReady &&
                          featured.map((product) => (
                          <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            className="group/menu-card block"
                          >
                            <span className="relative block aspect-[4/5] overflow-hidden rounded-card bg-mint">
                              <Image
                                src={product.image.src}
                                alt=""
                                fill
                                sizes="200px"
                                className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover/menu-card:scale-[1.04]"
                              />
                            </span>
                            <span className="mt-2.5 flex items-baseline justify-between gap-3 text-sm font-bold">
                              <span className="truncate">{product.name}</span>
                              <span className="tabular-nums text-slate">
                                {formatPrice(product.price)}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center: logo */}
          <Link href="/" aria-label="NovaXBeauty, home" className="flex items-center px-2">
            <Logo eager className="h-[40px] lg:h-[62px]" />
          </Link>

          {/* Right: actions (icons on phones, labels on desktop) */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setSearchPath(pathname)}
              aria-label="Search"
              aria-keyshortcuts="/"
              className={action}
            >
              <Search aria-hidden className="size-6 lg:hidden" strokeWidth={1.75} />
              <span className="hidden lg:inline">Search</span>
            </button>

            <AccountButton />

            {onCartPage ? (
              <Link
                href="/cart"
                aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
                aria-current="page"
                className={cn(action, "relative -mr-2 lg:mr-0")}
              >
                <BagBadge count={count} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
                className={cn(action, "relative -mr-2 lg:mr-0")}
              >
                <BagBadge count={count} />
              </button>
            )}
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuPath(null)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchPath(null)} />
    </>
  );
}

function BagBadge({ count }: { count: number }) {
  return (
    <>
      <ShoppingBag aria-hidden className="size-6 lg:hidden" strokeWidth={1.75} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute right-1 top-1 grid min-w-[17px] place-items-center rounded-[4px] bg-ink px-1 py-0.5 text-[10.5px] font-bold leading-none tabular-nums text-canvas lg:hidden"
        >
          {count}
        </span>
      )}
      <span className="hidden lg:inline">Bag ({count})</span>
    </>
  );
}
