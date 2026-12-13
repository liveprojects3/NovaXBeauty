"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Hides the storefront header and footer on the standalone `/pay` checkout page. */
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isPayPage = pathname === "/pay";

  return (
    <>
      {!isPayPage && header}
      <main id="main" className="flex-1">
        {children}
      </main>
      {!isPayPage && footer}
    </>
  );
}
