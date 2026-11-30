import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}

/**
 * Single source of truth for horizontal page gutters. Content runs the full
 * width of the screen with a narrow fluid gutter; only ultra-wide displays
 * are capped so lines of text never get absurd.
 */
export function Container({
  as: Tag = "div",
  className,
  children,
  ...rest
}: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full max-w-[2400px] px-[var(--gutter)]", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
