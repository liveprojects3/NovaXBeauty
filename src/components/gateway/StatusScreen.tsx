import { AutoRedirect } from "@/components/gateway/AutoRedirect";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface Action {
  label: string;
  href: string;
}

interface StatusScreenProps {
  tone: "success" | "processing" | "danger" | "neutral";
  eyebrow?: string;
  title: string;
  message: string;
  details?: { label: string; value: string }[];
  primary?: Action;
  secondary?: Action;
  autoRedirect?: { url: string; seconds: number; storeName: string };
}

const tones = {
  success: "bg-teal text-ink",
  processing: "bg-mint text-ink",
  danger: "bg-canvas text-ink border-2 border-ink",
  neutral: "bg-mint text-ink",
} as const;

/** One calm screen for every state of a payment: confirmed, processing, failed, or unknown. */
export function StatusScreen({ tone, eyebrow, title, message, details, primary, secondary, autoRedirect }: StatusScreenProps) {
  return (
    <section aria-labelledby="status-heading" className="px-[var(--gutter)] pb-3 pt-3">
      <div className={cn("rounded-panel p-8 sm:p-14 lg:p-20", tones[tone])}>
          {eyebrow && <p className="eyebrow mb-6">{eyebrow}</p>}
          <h1 id="status-heading" className="display-lg max-w-[18ch]">
            {title}
          </h1>
          <p className="lead mt-7 max-w-[38rem]">{message}</p>

          {details && details.length > 0 && (
            <dl className="mt-10 max-w-lg divide-y divide-ink/20 border-y border-ink/20 text-base">
              {details.map((detail) => (
                <div key={detail.label} className="flex items-baseline justify-between gap-6 py-4">
                  <dt className="text-ink/65">{detail.label}</dt>
                  <dd className="text-right font-bold">{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(primary || secondary) && (
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              {primary && (
                <ButtonLink href={primary.href} size="lg" arrow>
                  {primary.label}
                </ButtonLink>
              )}
              {secondary && (
                <ButtonLink href={secondary.href} variant="secondary" size="lg">
                  {secondary.label}
                </ButtonLink>
              )}
            </div>
          )}

          {autoRedirect && <AutoRedirect {...autoRedirect} />}
      </div>
    </section>
  );
}
