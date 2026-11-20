import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarIcon, CardIcon, CheckCircleIcon } from "@/components/icons";
import { CONFIRMATION_COOKIE, parseConfirmation } from "@/lib/booking/confirmation";
import { formatSlotLong } from "@/lib/booking/time";
import { getCatalog } from "@/lib/catalog";
import { servicePriceLabel } from "@/lib/data";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Booking confirmed",
  robots: { index: false },
};

export default function ConfirmedPage() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-20 md:px-8 md:py-24">
      <Suspense fallback={<div className="h-64" aria-hidden="true" />}>
        <Confirmation />
      </Suspense>
    </main>
  );
}

/**
 * Shows the booking that was just made in this browser. The details come
 * from a short-lived cookie set by the booking action, never from the URL.
 */
async function Confirmation() {
  const [cookieStore, { services, barbers, settings }] = await Promise.all([cookies(), getCatalog()]);
  const booking = parseConfirmation(cookieStore.get(CONFIRMATION_COOKIE)?.value);
  const service = booking && services.find((item) => item.slug === booking.serviceSlug);
  const barber = booking && barbers.find((item) => item.id === booking.barberId);

  if (!booking || !service || !barber) {
    return (
      <div className="text-center">
        <CalendarIcon size={48} className="mx-auto mb-5 text-gold" />
        <h1 className="display mb-4 text-[40px] text-white md:text-[56px]">No booking to show</h1>
        <p className="mx-auto mb-10 max-w-md text-text-muted">
          This page shows a booking right after it is made. To check an existing booking, email{" "}
          <a href={`mailto:${site.email}`} className="link-gold font-semibold break-all">
            {site.email}
          </a>
          .
        </p>
        <Link href="/book" className="btn btn-primary">
          Book a cut
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-10 text-center">
        <CheckCircleIcon size={48} className="mx-auto mb-5 text-gold" />
        <p className="eyebrow mb-3">Booking confirmed</p>
        <h1 className="display text-[40px] text-white md:text-[56px]">
          You&apos;re <span className="text-gold">booked in</span>
        </h1>
      </div>

      <div className="mb-6 rounded-2xl border border-border bg-surface p-6 text-[15px] md:p-8">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
          <dt className="text-text-subtle">Service</dt>
          <dd className="text-right text-text">{service.name}</dd>
          <dt className="text-text-subtle">Barber</dt>
          <dd className="text-right text-text">{barber.name}</dd>
          <dt className="text-text-subtle">When</dt>
          <dd className="text-right text-text">{formatSlotLong(booking.start)}</dd>
          <dt className="text-text-subtle">Reference</dt>
          <dd className="text-right font-mono text-text">{booking.ref.slice(0, 8).toUpperCase()}</dd>
        </dl>
        <p className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
          <span className="text-text-subtle">Price</span>
          <span className="font-display text-2xl text-gold">{servicePriceLabel(service)}</span>
        </p>
      </div>

      <p className="mb-6 flex items-center gap-2.5 rounded-xl bg-surface-gold p-4 text-[15px]">
        <CardIcon size={20} className="shrink-0 text-gold" />
        Pay in shop – cash or EFTPOS.
      </p>

      <p className="mb-10 text-[15px] text-text-muted">
        Need to change it? Please cancel or reschedule at least {settings.cancelPolicyHours} hours ahead. Email{" "}
        <a href={`mailto:${site.email}`} className="link-gold font-semibold break-all">
          {site.email}
        </a>
        .
      </p>

      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn btn-primary">
          Back to site
        </Link>
        <Link href="/book" className="btn btn-ghost">
          Book another
        </Link>
      </div>
    </>
  );
}
