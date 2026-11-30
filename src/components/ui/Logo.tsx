import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** Control the size with a height class, e.g. `h-14`; width follows (about 2.9:1). */
  className?: string;
  /** Load eagerly. Use for the header logo, which is always above the fold. */
  eager?: boolean;
  /** `light` is the same logo with the dark lettering flipped to light, for dark backgrounds. */
  variant?: "dark" | "light";
}

/**
 * The NovaXBeauty logo: a teal butterfly-and-profile mark with the NOVA X BEAUTY wordmark.
 * Source file: public/images/brand/novaxbeauty-logo.webp (transparent WebP, 1400 x 490, trimmed from public/images/nova-x-beauty-header.webp).
 * The default lettering is dark, so use it on light surfaces. On dark surfaces
 * use `variant="light"` (public/images/brand/novaxbeauty-logo-light.webp).
 */
export function Logo({ className, eager, variant = "dark" }: LogoProps) {
  return (
    <Image
      src={variant === "light" ? "/images/brand/novaxbeauty-logo-light.webp" : "/images/brand/novaxbeauty-logo.webp"}
      alt="NovaXBeauty"
      width={1400}
      height={490}
      sizes="200px"
      loading={eager ? "eager" : undefined}
      className={cn("h-14 w-auto select-none", className)}
    />
  );
}
