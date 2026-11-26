"use client";

import { useRef } from "react";
import { WorkVideo } from "@/components/home/work-video";
import { ChevronDownIcon } from "@/components/icons";

/** Short clips from the shop. Each file has a poster made from its first frame. */
const clips = [
  { slug: "shop-floor", eyebrow: "Shop life", title: "A day on the floor", label: "Barbers at work across the shop floor" },
  { slug: "family-cut", eyebrow: "Whānau", title: "Cuts for the whole crew", label: "Barber cutting a client's hair while family watch" },
  { slug: "kids-fade", eyebrow: "Kids cuts", title: "Little legend fade", label: "Close-up of a fresh fade on a young client" },
  { slug: "ring-light-cut", eyebrow: "In the chair", title: "Precision work", label: "Barber detailing a cut under the ring light" },
  { slug: "man-bun", eyebrow: "Finished look", title: "Fade and bun", label: "Undercut fade finished with a man bun" },
  { slug: "shop-wide", eyebrow: "The shop", title: "Come on in", label: "Wide view of the Imperial Barbers shop" },
];

/**
 * A sideways scrolling row of clips. Touch users swipe, keyboard users
 * focus the row and use the arrow keys, and the round buttons step one
 * card at a time on larger screens.
 */
export function WorkReel() {
  const rowRef = useRef<HTMLUListElement>(null);

  function step(direction: 1 | -1) {
    const row = rowRef.current;
    const card = row?.querySelector("li");
    if (!row || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: reduce ? "auto" : "smooth" });
  }

  const arrow =
    "flex size-11 items-center justify-center rounded-full border border-border text-text transition-colors hover:border-gold hover:text-gold";

  return (
    <div className="mt-16 md:mt-20">
      <div className="mb-6 flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-2">Reels</p>
          <h3 className="display text-2xl text-white md:text-3xl">Straight from the shop</h3>
        </div>
        <div className="hidden gap-3 md:flex">
          <button type="button" onClick={() => step(-1)} aria-label="Previous clips" className={arrow}>
            <ChevronDownIcon size={20} className="rotate-90" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next clips" className={arrow}>
            <ChevronDownIcon size={20} className="-rotate-90" />
          </button>
        </div>
      </div>

      <ul
        ref={rowRef}
        tabIndex={0}
        aria-label="Video reels"
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-color:var(--color-border-strong)_transparent] [scrollbar-width:thin] md:mx-0 md:px-0 motion-reduce:scroll-auto"
      >
        {clips.map((clip) => (
          <li key={clip.slug} className="w-[72%] shrink-0 snap-start min-[560px]:w-[42%] md:w-[calc((100%-48px)/4)]">
            <WorkVideo
              src={`/videos/${clip.slug}.mp4`}
              poster={`/videos/${clip.slug}-poster.jpg`}
              label={clip.label}
              eyebrow={clip.eyebrow}
              title={clip.title}
              className="aspect-9/16"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
