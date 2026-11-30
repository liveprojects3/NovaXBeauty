"use client";

import { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";

/**
 * Visual-only account control. There is no authentication in this storefront,
 * so activating it explains that instead of pretending to sign anyone in.
 */
export function AccountButton() {
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show() {
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 3200);
  }

  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        onClick={show}
        aria-label="Account"
        aria-describedby={visible ? "account-note" : undefined}
        className="grid h-11 place-items-center rounded-control px-2 text-[15px] font-bold transition-colors duration-200 hover:text-slate lg:px-3"
      >
        <UserRound aria-hidden className="size-6 lg:hidden" strokeWidth={1.75} />
        <span className="hidden lg:inline">Account</span>
      </button>
      {visible && (
        <p
          id="account-note"
          role="status"
          className="absolute right-0 top-full z-10 mt-2 w-60 rounded-card bg-ink px-4 py-3 text-sm leading-snug text-canvas [animation:rise-in_0.3s_var(--ease-out-quint)_both]"
        >
          Customer accounts aren&rsquo;t part of this demo storefront.
        </p>
      )}
    </div>
  );
}
