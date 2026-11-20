import Image from "next/image";
import { homeCards } from "@/lib/data";

/** Row of round service photos under the hero. */
export function ServiceCircles() {
  return (
    <section aria-label="Services at a glance" className="mx-auto max-w-[1100px] px-5 pt-16 pb-6 md:px-8 md:pt-[72px]">
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-8 md:gap-10">
        {homeCards.map((service) => (
          <li key={service.key}>
            <a href="#services" className="group flex flex-col items-center gap-3.5 text-text-body">
              <span className="block size-[88px] rounded-full border-2 border-gold p-1 transition-[transform,border-color] duration-200 group-hover:scale-105 group-hover:border-gold-hover md:size-28">
                <Image
                  src={service.image}
                  alt=""
                  width={224}
                  height={224}
                  sizes="112px"
                  className="photo-bw block size-full rounded-full object-cover"
                />
              </span>
              <span className="text-sm font-semibold">{service.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
