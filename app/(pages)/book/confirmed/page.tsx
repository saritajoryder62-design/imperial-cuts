import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardIcon, CheckCircleIcon } from "@/components/icons";
import { formatSlotLong } from "@/lib/booking/time";
import { getCatalog } from "@/lib/catalog";
import { servicePriceLabel } from "@/lib/data";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Booking confirmed",
  robots: { index: false },
};

export default function ConfirmedPage({ searchParams }: PageProps<"/book/confirmed">) {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-20 md:px-8 md:py-24">
      <Suspense fallback={<Heading />}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function Heading() {
  return (
    <div className="mb-10 text-center">
      <CheckCircleIcon size={48} className="mx-auto mb-5 text-gold" />
      <p className="eyebrow mb-3">Booking confirmed</p>
      <h1 className="display text-[40px] text-white md:text-[56px]">
        You&apos;re <span className="text-gold">booked in</span>
      </h1>
    </div>
  );
}

/**
 * Shows what was booked. The details come from the link the booking form
 * redirects to; the booking itself is only readable by staff.
 */
async function Confirmation({ searchParams }: Pick<PageProps<"/book/confirmed">, "searchParams">) {
  const [params, { services, barbers, settings }] = await Promise.all([searchParams, getCatalog()]);
  const service = services.find((item) => item.slug === params.service);
  const barber = barbers.find((item) => item.id === params.barber);
  const start = typeof params.start === "string" && !Number.isNaN(Date.parse(params.start)) ? params.start : null;
  const reference = typeof params.ref === "string" ? params.ref.slice(0, 8).toUpperCase() : null;

  return (
    <>
      <Heading />

      {service && barber && start && (
        <div className="mb-6 rounded-2xl border border-border bg-surface p-6 text-[15px] md:p-8">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
            <dt className="text-text-subtle">Service</dt>
            <dd className="text-right text-text">{service.name}</dd>
            <dt className="text-text-subtle">Barber</dt>
            <dd className="text-right text-text">{barber.name}</dd>
            <dt className="text-text-subtle">When</dt>
            <dd className="text-right text-text">{formatSlotLong(start)}</dd>
            {reference && (
              <>
                <dt className="text-text-subtle">Reference</dt>
                <dd className="text-right font-mono text-text">{reference}</dd>
              </>
            )}
          </dl>
          <p className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-text-subtle">Price</span>
            <span className="font-display text-2xl text-gold">{servicePriceLabel(service)}</span>
          </p>
        </div>
      )}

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
