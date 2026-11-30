import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Id of the item that starts open. */
  defaultOpen?: string;
  /** Items sharing a name open one at a time (native exclusive accordion). */
  name?: string;
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Native <details> accordion: accessible, keyboard friendly and fully
 * server-rendered. No client JavaScript required.
 */
export function Accordion({
  items,
  defaultOpen,
  name,
  tone = "dark",
  className,
}: AccordionProps) {
  const onDark = tone === "light";
  return (
    <div className={cn("border-t", onDark ? "hairline-light" : "hairline", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          name={name}
          open={item.id === defaultOpen}
          className={cn(
            "accordion group border-b",
            onDark ? "hairline-light" : "hairline",
          )}
        >
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-base font-bold tracking-[0.005em]">
            {item.title}
            <span aria-hidden className="relative block size-3.5 shrink-0">
              <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
              <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current transition-transform duration-300 ease-out group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <div
            className={cn(
              "pb-7 text-base leading-[1.7]",
              onDark ? "text-canvas/75" : "text-slate",
            )}
          >
            {item.content}
          </div>
        </details>
      ))}
    </div>
  );
}
