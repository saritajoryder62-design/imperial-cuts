"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/icons";

type Props = {
  src: string;
  poster: string;
  label: string;
  eyebrow: string;
  title: string;
  className?: string;
};

/**
 * A short, silent clip that plays on a loop while it is on screen.
 * It stays paused for visitors who ask for reduced motion, and the
 * button lets anyone pause or play it (WCAG 2.2.2). Once someone
 * presses pause, scrolling back does not start it again.
 */
export function WorkVideo({ src, poster, label, eyebrow, title, className = "" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByUser.current) {
          video.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByUser.current = false;
      video.play().catch(() => {});
    } else {
      pausedByUser.current = true;
      video.pause();
    }
  }

  return (
    <figure className={`group relative isolate overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="photo-bw absolute inset-0 -z-10 size-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_55%,rgba(0,0,0,0.85)_100%)]"
      />
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
        <span>
          <span className="eyebrow block text-xs">{eyebrow}</span>
          <span className="display mt-1 block text-xl text-white md:text-2xl">{title}</span>
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause video" : "Play video"}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
        >
          {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
        </button>
      </figcaption>
    </figure>
  );
}
