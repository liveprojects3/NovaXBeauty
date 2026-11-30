"use client";

import { Minus, Plus } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** Accessible name of the product being adjusted. */
  label: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Stepper with hard limits. The value can only be changed through the
 * buttons, so an invalid quantity can never be entered.
 */
export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = siteConfig.maxQuantityPerLine,
  label,
  size = "md",
  className,
}: QuantitySelectorProps) {
  const small = size === "sm";
  const buttonClass = cn(
    "grid place-items-center text-ink transition-colors duration-200 hover:bg-ink/[0.07] disabled:pointer-events-none disabled:opacity-35",
    small ? "size-9" : "size-12",
  );

  return (
    <div
      role="group"
      aria-label={`Quantity for ${label}`}
      className={cn(
        "inline-flex items-center rounded-control border border-ink/30",
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus aria-hidden className="size-3.5" strokeWidth={1.75} />
      </button>
      <span
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "text-center text-sm font-bold tabular-nums",
          small ? "w-8" : "w-10",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus aria-hidden className="size-3.5" strokeWidth={1.75} />
      </button>
    </div>
  );
}
