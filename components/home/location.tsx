import Link from "next/link";
import { CancellationPolicy } from "@/components/cancellation-policy";
import { CardIcon, PinIcon } from "@/components/icons";
import { openingHoursLines } from "@/lib/booking/time";
import { cancellationPolicyText, getCatalog } from "@/lib/catalog";
import { mapsEmbedUrl, mapsUrl, site } from "@/lib/site";

export async function Location() {
  const { shopHours, settings } = await getCatalog();
  const hours = openingHoursLines(shopHours);

  return (
    <section id="location" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-[120px]">
      <div className="grid gap-6 md:grid-cols-2 md:gap-12">
        <div className="rounded-2xl border border-border bg-surface p-8 md:p-12">
          <p className="mb-4 text-sm font-semibold tracking-[0.2em] text-gold uppercase">Location</p>
          <h2 className="display mb-6 text-[32px] text-text md:text-[40px]">Visit the shop</h2>
          <address className="mb-8 text-lg text-text-body not-italic">
            {site.address}
            <br />
            {site.region}
          </address>
          <h3 className="mb-3 text-[15px] font-semibold text-text">Opening hours</h3>
          <dl className="grid max-w-72 grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-base text-text-muted">
            {hours.map((line) => (
              <div key={line.days} className="contents">
                <dt>{line.days}</dt>
                <dd>{line.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          id="book"
          className="flex flex-col gap-4 rounded-2xl bg-gold p-8 text-ink md:p-12 [&_:focus-visible]:outline-ink"
        >
          <p className="text-sm font-semibold tracking-[0.2em] text-[#3A2E1A] uppercase">Book Online</p>
          <h2 className="display text-[32px] md:text-[40px]">Ready for your next cut?</h2>
          <p className="text-lg text-[#2A2418]">Lock in your time online and skip the wait.</p>
          <div className="my-2 flex items-center gap-3 rounded-2xl bg-ink/[0.08] px-5 py-4">
            <CardIcon size={22} className="shrink-0" />
            <span className="text-base font-medium">
              No payment online – pay in shop with <strong>cash or EFTPOS</strong>.
            </span>
          </div>
          <Link
            href="/book"
            className="btn self-start bg-black px-8 py-4 text-[15px] text-text hover:bg-[#1A1816]"
          >
            Book Now
          </Link>
          <CancellationPolicy
            text={cancellationPolicyText(settings)}
            id="cancellation-policy"
            className="text-[15px] text-[#2A2418]"
          />
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface md:mt-12">
        <iframe
          src={mapsEmbedUrl}
          title="Map showing Imperial Cuts in Te Puke"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[360px] w-full border-0 [filter:grayscale(1)_invert(0.9)_contrast(0.9)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-4">
          <p className="flex items-center gap-2.5 text-[15px] text-text-muted">
            <PinIcon size={22} className="shrink-0 text-gold" />
            {site.name}, {site.region}
          </p>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost px-[22px]">
            Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
