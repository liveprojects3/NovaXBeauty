"use client";

import { useId, useState, type FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "done"; email: string };

/**
 * Newsletter signup with real client-side validation. There is no backend,
 * so success is shown as an explicit demo confirmation: nothing is stored.
 */
export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const inputId = useId();
  const messageId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setStatus({ kind: "error", message: "Please enter your email address." });
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setStatus({
        kind: "error",
        message: "That doesn’t look like a valid email. Try name@example.com.",
      });
      return;
    }
    setStatus({ kind: "done", email: value });
    setEmail("");
  }

  const done = status.kind === "done";
  const error = status.kind === "error";

  return (
    <section aria-labelledby="newsletter-heading" className="px-[var(--gutter)]">
      <div className="on-teal grid overflow-hidden rounded-panel bg-teal text-ink lg:grid-cols-12">
      <div className="p-8 sm:p-12 lg:col-span-7 lg:p-16 xl:p-20">
        <p className="eyebrow mb-7 ">
          The list
        </p>
        <h2 id="newsletter-heading" className="display-lg">
          Skincare notes, <span className="accent">sent sparingly.</span>
        </h2>
        <p className="lead mt-7 max-w-xl">
          Occasional notes on routines, ingredients and new formulas. No noise, no daily
          emails.
        </p>

        <div className="mt-10 max-w-2xl">
          {done ? (
            <div role="status" className="rounded-card border-2 border-ink p-6">
              <p className="eyebrow">Demo confirmation</p>
              <p className="display-sm mt-3">Thank you.</p>
              <p className="mt-3 text-base font-bold leading-relaxed">
                {status.email} looks good. This is a demo storefront with no backend, so
                your email was not saved or sent anywhere.
              </p>
              <button
                type="button"
                onClick={() => setStatus({ kind: "idle" })}
                className="mt-5 text-sm font-extrabold underline underline-offset-4 transition-colors hover:text-canvas"
              >
                Try another address
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor={inputId} className="eyebrow mb-3 block">
                Email address
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id={inputId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setStatus({ kind: "idle" });
                  }}
                  placeholder="you@example.com"
                  aria-invalid={error}
                  aria-describedby={messageId}
                  className={cn(
                    "h-16 w-full min-w-0 rounded-control border sm:w-auto sm:flex-1-2 bg-canvas px-5 text-lg font-bold text-ink placeholder:text-slate focus:border-ink focus:outline-none",
                    error ? "border-ink" : "border-canvas",
                  )}
                />
                <Button type="submit" size="lg">
                  Subscribe
                </Button>
              </div>
              <p
                id={messageId}
                role={error ? "alert" : undefined}
                className="mt-3 min-h-[2.5rem] text-sm font-bold leading-relaxed"
              >
                {error
                  ? status.message
                  : "Demo form: no backend is connected, so nothing is stored."}
              </p>
            </form>
          )}
        </div>
      </div>

      <div className="relative min-h-[18rem] lg:col-span-5 lg:min-h-0">
        <Image
          src="/images/brand/newsletter-banner.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="object-cover object-right"
        />
      </div>
      </div>
    </section>
  );
}
