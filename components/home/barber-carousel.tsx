"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { initials, type Barber } from "@/lib/data";

/**
 * Scroll-snap carousel of barber cards. Works with 1 to n barbers; the dot
 * markers and carousel semantics only appear when there is more than one.
 */
export function BarberCarousel({ barbers }: { barbers: Barber[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const isCarousel = barbers.length > 1;

  useEffect(() => {
    const track = trackRef.current;
    if (!isCarousel || !track) return;

    let frame = 0;
    let settled = 0;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    const nearestSlide = () => {
      const slides = Array.from(track.children) as HTMLElement[];
      // At the far end the last card cannot snap to the start edge.
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return slides.length - 1;
      let best = 0;
      let bestDistance = Infinity;
      slides.forEach((slide, index) => {
        const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      return best;
    };

    const onSettle = () => {
      const index = nearestSlide();
      if (index !== settled) {
        settled = index;
        setAnnouncement(`${barbers[index].name}, ${index + 1} of ${barbers.length}`);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(nearestSlide()));
      if (!("onscrollend" in window)) {
        clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(onSettle, 150);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onSettle);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fallbackTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onSettle);
    };
  }, [barbers, isCarousel]);

  function goTo(index: number) {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    setActive(index);
    // Smooth or instant comes from CSS, which honours reduced motion.
    track.scrollTo({ left: slide.offsetLeft });
  }

  return (
    <div
      {...(isCarousel && { role: "region", "aria-roledescription": "carousel", "aria-label": "Our barbers" })}
    >
      <div
        ref={trackRef}
        className="carousel-track relative flex snap-x snap-mandatory gap-8 overflow-x-auto pb-6"
        {...(isCarousel && { tabIndex: 0, role: "group", "aria-label": "Barber cards" })}
      >
        {barbers.map((barber, index) => (
          <div
            key={barber.id}
            className={`flex shrink-0 grow-0 snap-start ${isCarousel ? "basis-[85%] md:basis-[42%]" : "basis-full"}`}
            {...(isCarousel && {
              role: "group",
              "aria-roledescription": "slide",
              "aria-label": `${index + 1} of ${barbers.length}`,
            })}
          >
            <BarberCard barber={barber} wide={!isCarousel} />
          </div>
        ))}
      </div>

      {isCarousel && (
        <>
          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>
          <nav aria-label="Choose a barber" className="mt-4 flex justify-center gap-1">
            {barbers.map((barber, index) => (
              <button
                key={barber.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show ${barber.name}`}
                aria-current={index === active ? "true" : undefined}
                className="group flex size-11 touch-manipulation items-center justify-center"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-200 ${
                    index === active ? "w-6 bg-gold" : "w-2.5 bg-text-subtle group-hover:bg-gold-hover"
                  }`}
                />
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

/**
 * `wide` lays a lone barber's card out side by side (photo | text) on
 * desktop, so one card does not sit in a mostly empty row.
 */
function BarberCard({ barber, wide = false }: { barber: Barber; wide?: boolean }) {
  const firstName = barber.name.split(" ")[0];
  return (
    <article
      className={`flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface ${wide ? "md:flex-row" : ""}`}
    >
      <div
        className={`relative flex h-[300px] shrink-0 items-center justify-center bg-[#24211E] ${wide ? "md:h-auto md:min-h-[400px] md:w-[42%]" : "md:h-[360px]"}`}
      >
        {barber.photoUrl ? (
          <Image
            src={barber.photoUrl}
            alt={`${barber.name}, barber at Imperial Cuts`}
            fill
            sizes="(width >= 900px) 520px, 85vw"
            className="photo-bw object-cover"
          />
        ) : (
          <span aria-hidden="true" className="font-display text-[112px] leading-none font-semibold text-gold/80">
            {initials(barber.name)}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-3 p-7 md:p-8 ${wide ? "md:justify-center md:p-14" : ""}`}>
        <h3 className={`display text-[28px] text-text ${wide ? "md:text-4xl" : ""}`}>{barber.name}</h3>
        <p className="text-sm font-semibold tracking-[0.08em] text-gold uppercase">{barber.role}</p>
        <p className={`mb-3 text-base text-text-muted ${wide ? "max-w-[46ch] md:text-[17px]" : "flex-1"}`}>{barber.bio}</p>
        <Link href={`/book?barber=${barber.id}`} className="btn btn-ghost self-start px-[22px]">
          Book with {firstName}
        </Link>
      </div>
    </article>
  );
}
