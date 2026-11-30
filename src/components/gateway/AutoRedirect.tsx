"use client";

import { useEffect, useState } from "react";

interface AutoRedirectProps {
  url: string;
  seconds: number;
  storeName: string;
}

/** Counts down and then sends the customer back to the store. They can stop it and stay here. */
export function AutoRedirect({ url, seconds, storeName }: AutoRedirectProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped) return;
    if (remaining <= 0) {
      window.location.assign(url);
      return;
    }
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining, stopped, url]);

  return (
    <p role="status" aria-live="polite" className="mt-6 text-base font-bold text-ink">
      {stopped ? (
        "Automatic redirect stopped."
      ) : (
        <>
          Returning to {storeName} in {remaining}s.{" "}
          <button
            type="button"
            onClick={() => setStopped(true)}
            className="underline decoration-teal decoration-2 underline-offset-4 hover:text-ink"
          >
            Stay on this page
          </button>
        </>
      )}
    </p>
  );
}
