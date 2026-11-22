import Image from "next/image";
import Link from "next/link";
import { BeardIcon, ClipperIcon, CombIcon, KidIcon, ScissorsIcon } from "@/components/icons";
import { getCatalog } from "@/lib/catalog";
import { formatPrice, homeCards, priceLineLabels, type ServiceIcon } from "@/lib/data";

const icons: Record<ServiceIcon, typeof ScissorsIcon> = {
  scissors: ScissorsIcon,
  clipper: ClipperIcon,
  beard: BeardIcon,
  comb: CombIcon,
  kid: KidIcon,
};

export async function Services() {
  const { services } = await getCatalog();

  // Match each card to its live services; a card with none active is hidden.
  const cards = homeCards
    .map((card) => ({ card, matched: services.filter((service) => card.slugs.includes(service.slug)) }))
    .filter(({ matched }) => matched.length > 0);

  return (
    <section id="services" className="border-t border-divider px-5 py-20 md:px-8 md:py-22">
      <div className="mx-auto max-w-310">
        <div className="mb-12 text-center md:mb-14">
          <p className="eyebrow mb-3">Services &amp; Prices</p>
          <h2 className="display text-4xl text-white md:text-5xl">
            Services We <span className="text-gold">Provide</span>
          </h2>
          <p className="mt-3 text-[15px] text-text-subtle">Pay in shop – cash or EFTPOS</p>
        </div>

        <ul className="grid gap-6 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
          {cards.map(({ card, matched }) => {
            const Icon = icons[card.icon];
            const single = matched.length === 1 ? matched[0] : null;
            const fromCents = Math.min(...matched.map((service) => service.priceCents));
            // "From" when the price can vary: any "from" price, or services on one card with different prices.
            const samePrice = matched.every((service) => service.priceCents === fromCents);
            const showFrom = !samePrice || matched.some((service) => service.priceFrom);
            return (
              <li key={card.key}>
                <article className="relative isolate flex h-full min-h-95 flex-col gap-3.5 overflow-hidden rounded-2xl border border-border px-7 pt-45 pb-8">
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    sizes="(width >= 900px) 250px, 100vw"
                    className="photo-bw -z-20 object-cover object-[center_30%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.55)_0%,rgba(0,0,0,0.9)_65%)]"
                  />
                  <Icon size={36} className="text-gold" />
                  <h3 className="display text-2xl text-gold">{card.name}</h3>
                  <p className="flex-1 text-[15px] text-[#D6D0C6]">
                    {single ? single.description : card.description}
                    {!single &&
                      matched.map((service) => (
                        <span key={service.id} className="block">
                          {priceLineLabels[service.slug] ?? service.name}:{" "}
                          <strong className="text-text">{formatPrice(service.priceCents)}</strong>
                        </span>
                      ))}
                  </p>
                  <div className="flex items-center justify-between border-t border-border pt-3.5">
                    <p className="font-display text-[22px] tracking-[0.02em] text-text uppercase">
                      {showFrom && (
                        <>
                          <span className="text-[13px] tracking-[0.08em] text-text-subtle">From</span>{" "}
                        </>
                      )}
                      {formatPrice(fromCents)}
                    </p>
                    <Link
                      href={single ? `/book?service=${single.slug}` : "/book"}
                      aria-label={`Book ${card.name}`}
                      className="link-gold flex min-h-11 items-center text-[13px] font-semibold tracking-widest uppercase"
                    >
                      Book <span aria-hidden="true">&nbsp;→</span>
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
