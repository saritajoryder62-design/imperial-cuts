import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking/booking-form";
import { availabilityKey, loadAvailability } from "@/lib/booking/availability";
import { upcomingDays } from "@/lib/booking/time";
import { cancellationPolicyText, getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book Online",
  description: "Book your cut at Imperial Cuts Te Puke. Pick a time online, pay in shop with cash or EFTPOS.",
};

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <main className="mx-auto max-w-[1240px] px-5 pt-14 pb-24 md:px-8 md:pt-16">
      <p className="eyebrow mb-2">Book Online</p>
      <h1 className="display mb-2 text-[40px] text-white md:text-[52px]">
        Lock in your <span className="text-gold">chair</span>
      </h1>
      <p className="mb-10 text-base text-text-subtle md:mb-12">No payment online – pay in shop with cash or EFTPOS.</p>

      <Suspense fallback={<BookingSkeleton />}>
        <BookingLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/** Runs per request: free times change with every booking. */
async function BookingLoader({ searchParams }: Pick<PageProps<"/book">, "searchParams">) {
  await connection();
  const [params, catalog] = await Promise.all([searchParams, getCatalog()]);
  const { services, barbers, settings } = catalog;

  if (services.length === 0 || barbers.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-surface p-8 text-text-muted">
        Online booking isn&apos;t available right now. Please email{" "}
        <a href={`mailto:${site.email}`} className="link-gold font-semibold">
          {site.email}
        </a>{" "}
        to book.
      </p>
    );
  }

  // "/book?service=skin-fade" and "/book?barber=<id>" pre-select a choice.
  const service = services.find((item) => item.slug === params.service) ?? services[0];
  const barber = barbers.find((item) => item.id === params.barber) ?? barbers[0];

  const now = new Date();
  const availability = await loadAvailability(catalog, barber.id, service.id, now);

  return (
    <BookingForm
      services={services}
      barbers={barbers}
      days={upcomingDays(now, settings.bookingWindowDays)}
      initialServiceId={service.id}
      initialBarberId={barber.id}
      initialAvailability={{ key: availabilityKey(barber.id, service.id), data: availability ?? {} }}
      policyText={cancellationPolicyText(settings)}
    />
  );
}

function BookingSkeleton() {
  return (
    <div aria-hidden="true" className="grid items-start gap-12 md:grid-cols-[1fr_360px] motion-safe:animate-pulse">
      <div className="flex flex-col gap-4">
        <div className="h-7 w-56 rounded bg-surface-2" />
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-[86px] rounded-2xl border border-border bg-surface" />
          ))}
        </div>
      </div>
      <div className="h-[420px] rounded-2xl border border-border bg-surface" />
    </div>
  );
}
