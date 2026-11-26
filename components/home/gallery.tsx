import Image from "next/image";
import Link from "next/link";
import { WorkReel } from "@/components/home/work-reel";
import { WorkVideo } from "@/components/home/work-video";

/** Client photos from the shop. Portrait 9:16 except the mural shot (3:4). */
const photos = [
  { src: "/gallery/burst-fade-mullet.webp", alt: "Burst fade with a textured top, seen from the side", w: 900, h: 1600 },
  { src: "/gallery/sharp-fade.webp", alt: "High skin fade with a short crop, seen from behind", w: 900, h: 1600 },
  { src: "/gallery/skin-fade-beard.webp", alt: "Skin fade blended into a full, shaped beard", w: 900, h: 1600 },
  { src: "/gallery/crop-lineup.webp", alt: "Short crop with a crisp skin fade, head tilted down", w: 900, h: 1600 },
  { src: "/gallery/shop-mural.webp", alt: "Barber at work in front of the shop's painted mural", w: 900, h: 1200 },
  { src: "/gallery/textured-crop.webp", alt: "Textured crop with a low fade, side profile", w: 900, h: 1600 },
];

export function Gallery() {
  return (
    <section id="work" className="border-t border-divider px-5 py-20 md:px-8 md:py-22">
      <div className="mx-auto max-w-310">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-3">See Our Work</p>
            <h2 className="display text-4xl text-white md:text-5xl">
              Fresh from <span className="text-gold">the chair</span>
            </h2>
            <p className="mt-3 max-w-120 text-[15px] text-text-muted">
              Real cuts on real clients, straight from the shop floor in Te Puke.
            </p>
          </div>
          <Link href="/book" className="btn btn-ghost">
            Book Your Cut
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <WorkVideo
            src="/videos/cuts-reel.mp4"
            poster="/videos/cuts-reel-poster.jpg"
            label="Short clip of finished cuts at Imperial Barbers"
            eyebrow="In the chair"
            title="Fresh off the clippers"
            className="col-span-2 aspect-4/5 md:col-span-1 md:row-span-2 md:aspect-auto"
          />
          {photos.map((photo) => (
            <figure key={photo.src} className="relative aspect-4/5 overflow-hidden rounded-2xl border border-border bg-surface">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.w}
                height={photo.h}
                sizes="(width >= 900px) 300px, 50vw"
                className="photo-bw size-full object-cover object-[center_35%] motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:hover:scale-[1.04]"
              />
            </figure>
          ))}
        </div>

        <WorkReel />
      </div>
    </section>
  );
}
