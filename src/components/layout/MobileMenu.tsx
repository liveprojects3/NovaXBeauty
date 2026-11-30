"use client";

import { useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";
import { useBodyScrollLock, useDialogFocus, useEscapeKey } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/** Slide-in navigation for small screens. */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useBodyScrollLock(open);
  useEscapeKey(open, onClose);
  useDialogFocus(open, panelRef, closeRef);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[70] lg:hidden transition-[visibility] duration-500",
        open ? "visible" : "invisible",
      )}
      inert={!open}
    >
      <div
        className={cn(
          "absolute inset-0 bg-ink/55 transition-opacity duration-500 ease-out",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute left-0 top-0 flex h-full w-[min(26rem,90vw)] flex-col overflow-y-auto bg-canvas",
          "transition-transform duration-500 ease-[var(--ease-out-quint)]",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b hairline px-6">
          <Link href="/" onClick={onClose} aria-label="NovaXBeauty, home">
            <Logo className="h-[46px]" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="-mr-2 grid size-11 place-items-center rounded-control transition-colors hover:bg-ink/[0.07]"
          >
            <X aria-hidden className="size-5" strokeWidth={2} />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex flex-1 flex-col px-6 pb-8 pt-8">
          <ul className="space-y-1">
            {siteConfig.nav.map((item, i) => (
              <li
                key={item.href}
                className={cn(
                  "transition-all duration-700 ease-[var(--ease-out-quint)]",
                  open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                )}
                style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
              >
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="block py-2 text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.045em] transition-colors hover:text-slate"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 border-t hairline pt-8">
            <p className="eyebrow mb-4 text-slate">Shop by category</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {siteConfig.shopLinks.slice(1).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="block py-2.5 text-base font-bold transition-colors hover:text-slate"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto border-t hairline pt-8">
            <ul className="space-y-1">
              {siteConfig.supportLinks.slice(0, 2).map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="block py-2 text-sm text-slate transition-colors hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}
