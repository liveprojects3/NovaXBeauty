"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn, formatPrice } from "@/lib/utils";

export interface RoutineView {
  id: string;
  title: string;
  headline: string;
  description: string;
  image: { src: string; alt: string };
  total: number;
  steps: {
    step: number;
    label: string;
    note: string;
    product: {
      slug: string;
      name: string;
      size: string;
      price: number;
      image: { src: string; alt: string };
    };
  }[];
}

/** Morning / evening routine switcher with an add-the-whole-routine action. */
export function RoutineTabs({ routines }: { routines: RoutineView[] }) {
  const [activeId, setActiveId] = useState(routines[0].id);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const { add, openCart } = useCart();

  const active = routines.find((r) => r.id === activeId) ?? routines[0];

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = routines.findIndex((r) => r.id === activeId);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % routines.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + routines.length) % routines.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = routines.length - 1;
    else return;
    event.preventDefault();
    const target = routines[next];
    setActiveId(target.id);
    tabRefs.current[target.id]?.focus();
  }

  function addRoutine() {
    const slugs = Array.from(new Set(active.steps.map((s) => s.product.slug)));
    slugs.forEach((slug) => add(slug, 1, false));
    setJustAdded(active.id);
    openCart();
  }

  return (
    <div className="grid grid-cols-1 gap-3 rounded-panel bg-mint p-3 sm:p-4 lg:grid-cols-12 lg:items-start lg:gap-4">
      {/* Image: square, flush left, sticks beside the steps so the whole product group always shows */}
      <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+0.5rem)] lg:col-span-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-aqua lg:aspect-square">
        {routines.map((routine) => (
          <Image
            key={routine.id}
            src={routine.image.src}
            alt={routine.image.alt}
            fill
            sizes="(min-width: 1024px) 42vw, 100vw"
            className={cn(
              "object-cover transition-opacity duration-700 ease-out",
              routine.id === activeId ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={routine.id !== activeId}
          />
        ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-col px-3 py-6 sm:px-6 sm:py-8 lg:col-span-6 lg:px-8 lg:py-8 xl:px-12">
        <div
          role="tablist"
          aria-label="Choose a routine"
          onKeyDown={onKeyDown}
          className="inline-flex self-start rounded-control border-2 border-ink p-1"
        >
          {routines.map((routine) => {
            const selected = routine.id === activeId;
            return (
              <button
                key={routine.id}
                ref={(el) => {
                  tabRefs.current[routine.id] = el;
                }}
                role="tab"
                type="button"
                id={`routine-tab-${routine.id}`}
                aria-selected={selected}
                aria-controls={`routine-panel-${routine.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(routine.id)}
                className={cn(
                  "h-11 min-w-32 rounded-[3px] px-6 text-base font-extrabold transition-colors duration-300",
                  selected ? "bg-ink text-canvas" : "text-ink hover:bg-ink/10",
                )}
              >
                {routine.title}
              </button>
            );
          })}
        </div>

        {routines.map((routine) => (
          <div
            key={routine.id}
            role="tabpanel"
            id={`routine-panel-${routine.id}`}
            aria-labelledby={`routine-tab-${routine.id}`}
            hidden={routine.id !== activeId}
            className="flex flex-1 flex-col"
          >
            <h3 className="display-md mt-10">{routine.headline}</h3>
            <p className="lead mt-5 max-w-[38rem] text-ink/75">{routine.description}</p>

            <ol className="mt-9 border-t-2 border-ink/20">
              {routine.steps.map((step) => (
                <li key={step.step} className="border-b-2 border-ink/20">
                  <Link
                    href={`/products/${step.product.slug}`}
                    className="group/step flex items-center gap-4 py-4 transition-colors sm:gap-6"
                  >
                    <span className="w-8 shrink-0 text-3xl font-extrabold text-slate">
                      {step.step}
                    </span>
                    <span className="relative block aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-[5px] bg-canvas sm:w-16">
                      <Image
                        src={step.product.image.src}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block text-slate">{step.label}</span>
                      <span className="mt-1.5 block truncate text-lg font-extrabold tracking-[-0.02em]">
                        {step.product.name}
                      </span>
                      <span className="mt-0.5 hidden text-sm text-ink/70 sm:block">
                        {step.note}
                      </span>
                    </span>
                    <span className="text-lg font-extrabold tabular-nums">
                      {formatPrice(step.product.price)}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="hidden size-5 shrink-0 text-slate transition-all duration-300 group-hover/step:-translate-y-0.5 group-hover/step:translate-x-0.5 group-hover/step:text-ink sm:block"
                      strokeWidth={2.25}
                    />
                  </Link>
                </li>
              ))}
            </ol>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-auto lg:pt-10">
              <Button
                size="lg"
                fullWidth
                className="sm:w-auto"
                onClick={addRoutine}
                aria-label={`Add the ${routine.title.toLowerCase()} routine to bag, ${formatPrice(routine.total)}`}
              >
                Add {routine.title.toLowerCase()} routine · {formatPrice(routine.total)}
              </Button>
              <ButtonLink href="/shop" variant="secondary" size="lg" fullWidth className="sm:w-auto">
                Shop all
              </ButtonLink>
            </div>
            {justAdded === routine.id && (
              <p className="mt-3 text-sm font-bold text-slate" role="status">
                Routine added to your bag.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
