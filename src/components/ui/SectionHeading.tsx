import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  as?: "h1" | "h2" | "h3";
  size?: "xl" | "lg" | "md";
  tone?: "dark" | "light";
  className?: string;
  titleClassName?: string;
  id?: string;
}

const sizeClass = {
  xl: "display-xl",
  lg: "display-lg",
  md: "display-md",
} as const;

/** Small label, big bold title, optional supporting copy. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Tag = "h2",
  size = "lg",
  tone = "dark",
  className,
  titleClassName,
  id,
}: SectionHeadingProps) {
  const onDark = tone === "light";
  return (
    <div className={cn("flex flex-col", className)}>
      {eyebrow && (
        <p className={cn("eyebrow mb-5", onDark ? "text-teal" : "text-slate")}>{eyebrow}</p>
      )}
      <Tag
        id={id}
        className={cn(sizeClass[size], onDark ? "text-canvas" : "text-ink", titleClassName)}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={cn(
            "lead mt-6 max-w-[36rem]",
            onDark ? "text-canvas/80" : "text-slate",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
