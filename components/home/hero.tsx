import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

/** Animation delay for the staggered fade-up (globals.css, .hero-up). */
const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

/*
 * The logo photo is a sign on a near-black background. Fading its outer
 * margin hides the square edge (and a speck in one corner) once it is
 * blended onto the hero; the sign itself sits inside that margin.
 * Inline because the CSS build step drops this rule from globals.css.
 */
const logoMask: CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)",
  maskComposite: "intersect",
};

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-[640px] items-center justify-center overflow-hidden text-center md:min-h-[720px]">
      <div className="hero-zoom absolute inset-0" aria-hidden="true">
        <Image
          src="/images/hero-hands.jpg"
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="photo-bw object-cover object-[center_45%]"
        />
      </div>
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

      <div className="relative flex max-w-[900px] flex-col items-center gap-5 px-5 py-20 md:gap-6 md:px-8 md:py-[88px]">
        {/* The glow and the blend sit on the wrapper so they follow the masked shape, not the photo's square edge. */}
        <span className="hero-logo block mix-blend-screen">
          <Image
            src="/images/logo-sign.jpg"
            alt=""
            width={1080}
            height={716}
            sizes="240px"
            loading="eager"
            style={logoMask}
            className="block h-auto w-[200px] md:w-[240px]"
          />
        </span>
        <h1
          className="hero-up font-display text-[44px] leading-[1.05] font-bold tracking-[0.02em] text-white uppercase md:text-[72px]"
          style={delay(0.25)}
        >
          Imperial Cuts Te Puke
        </h1>
        <p className="hero-up -mt-2 font-script text-[36px] leading-[1.2] text-gold min-[480px]:text-[44px] md:text-[56px]" style={delay(0.45)}>
          The baddest cuts in town
        </p>
        <p className="hero-up max-w-[640px] text-base text-text-body md:text-lg" style={delay(0.6)}>
          Imperial Cuts is a local Te Puke barbershop built on precision, good chat and a chair you&apos;ll want to
          come back to. From skin fades to beard tidy-ups, every cut gets our full attention. Walk in looking good,
          walk out feeling better.
        </p>
        <div className="hero-up mt-2 flex flex-wrap justify-center gap-4" style={delay(0.75)}>
          <Link href="/book" className="btn btn-primary px-8 py-3.5">
            Book Now
          </Link>
          <a href="#services" className="btn btn-ghost-light px-8 py-3.5">
            Our Services
          </a>
        </div>
      </div>
    </section>
  );
}
