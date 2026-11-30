"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/data/products";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: ProductImage[];
  name: string;
  className?: string;
}

const SWIPE_THRESHOLD = 45;

/**
 * Product gallery: crossfading main image, thumbnails, arrows, swipe on
 * touch, keyboard arrows, and a hover zoom for mouse users.
 */
export function ProductGallery({ images, name, className }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const total = images.length;

  const go = (direction: 1 | -1) => setActive((i) => (i + direction + total) % total);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (swipeStart.current === null) return;
    const delta = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(delta) > SWIPE_THRESHOLD) go(delta < 0 ? 1 : -1);
  }

  function onMouseMove(event: MouseEvent<HTMLDivElement>) {
    const stack = stackRef.current;
    if (!stack) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    stack.style.transformOrigin = `${x}% ${y}%`;
  }

  return (
    <div
      className={cn("flex flex-col gap-3 lg:flex-row-reverse lg:gap-4", className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${name} images`}
      onKeyDown={onKeyDown}
    >
      {/* Main image */}
      <div
        className="group/zoom relative min-w-0 flex-1 touch-pan-y overflow-hidden rounded-card bg-ink/[0.06] pointer-fine:cursor-zoom-in"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onMouseMove={onMouseMove}
      >
        <div
          ref={stackRef}
          className="relative aspect-[4/5] transition-transform duration-500 ease-out pointer-fine:group-hover/zoom:scale-[1.7]"
        >
          {images.map((image, i) => (
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              fill
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              sizes="(min-width: 1520px) 780px, (min-width: 1024px) 52vw, 100vw"
              draggable={false}
              className={cn(
                "object-cover transition-opacity duration-500 ease-out",
                i === active ? "opacity-100" : "opacity-0",
              )}
              aria-hidden={i !== active}
            />
          ))}
        </div>

        <p
          className="pointer-events-none absolute bottom-3 left-3 rounded-[4px] bg-canvas px-2.5 py-1.5 text-xs font-bold tabular-nums leading-none tracking-[0.06em]"
          aria-live="polite"
        >
          {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>

        {total > 1 && (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="grid size-10 place-items-center rounded-control bg-canvas transition-colors hover:bg-ink hover:text-canvas"
            >
              <ChevronLeft aria-hidden className="size-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="grid size-10 place-items-center rounded-control bg-canvas transition-colors hover:bg-ink hover:text-canvas"
            >
              <ChevronRight aria-hidden className="size-[18px]" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {total > 1 && (
        <ul className="grid shrink-0 grid-cols-4 gap-2.5 lg:w-[5.25rem] lg:grid-cols-1 lg:gap-3 lg:self-start">
          {images.map((image, i) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${total}`}
                aria-current={i === active}
                className={cn(
                  "relative block aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-ink/[0.06] outline outline-1 -outline-offset-1 transition-all duration-300",
                  i === active
                    ? "outline-2 outline-ink"
                    : "outline-transparent opacity-75 hover:opacity-100",
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="84px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
