import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "light"
  | "outline-light"
  | "accent";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-canvas border-2 border-ink hover:bg-slate hover:border-slate",
  secondary:
    "bg-transparent text-ink border-2 border-ink hover:bg-ink hover:text-canvas",
  light: "bg-canvas text-ink border-2 border-canvas hover:bg-mint hover:border-mint",
  "outline-light":
    "bg-transparent text-canvas border-2 border-canvas hover:bg-canvas hover:text-ink",
  accent: "bg-teal text-ink border-2 border-teal hover:bg-canvas hover:border-canvas",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-11 px-5 text-sm",
  md: "h-[3.25rem] px-7 text-base",
  lg: "h-16 px-9 text-lg",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
}: StyleProps) {
  return cn(
    "group/btn inline-flex select-none items-center justify-center gap-3 rounded-control text-center font-extrabold tracking-[-0.01em]",
    "transition-colors duration-300 ease-out",
    "disabled:pointer-events-none disabled:opacity-45",
    variants[variant],
    sizes[size],
    fullWidth && "w-full",
    className,
  );
}

function Arrow() {
  return (
    <ArrowRight
      aria-hidden
      className="size-5 transition-transform duration-300 ease-out group-hover/btn:translate-x-1"
      strokeWidth={2.25}
    />
  );
}

/* Native button ------------------------------------------------------------ */

interface ButtonProps
  extends StyleProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  arrow?: boolean;
}

export function Button({
  variant,
  size,
  fullWidth,
  className,
  arrow,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
      {arrow && <Arrow />}
    </button>
  );
}

/* Link styled as a button -------------------------------------------------- */

interface ButtonLinkProps extends StyleProps {
  href: string;
  arrow?: boolean;
  prefetch?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant,
  size,
  fullWidth,
  className,
  arrow,
  prefetch,
  onClick,
  children,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      onClick={onClick}
      className={buttonClasses({ variant, size, fullWidth, className })}
    >
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

/* Inline link -------------------------------------------------------------- */

interface TextLinkProps {
  href: string;
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
  onClick?: () => void;
}

/** Bold inline link with a heavy underline and arrow. */
export function TextLink({
  href,
  children,
  tone = "dark",
  className,
  onClick,
}: TextLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group/link inline-flex items-center gap-2.5 border-b-2 pb-1 text-base font-extrabold tracking-[-0.01em] transition-colors duration-300",
        tone === "dark"
          ? "border-teal text-ink hover:border-ink"
          : "border-teal text-canvas hover:border-canvas",
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden
        className="size-5 transition-transform duration-300 ease-out group-hover/link:translate-x-1"
        strokeWidth={2.25}
      />
    </Link>
  );
}
