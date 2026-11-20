"use client";

import { site } from "@/lib/site";

/** Shown if the booking page fails to load (for example, the database is down). */
export default function BookingError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-24 text-center md:px-8">
      <p className="eyebrow mb-3">Book Online</p>
      <h1 className="display mb-4 text-[40px] text-white">Booking is having a moment</h1>
      <p className="mx-auto mb-10 max-w-md text-text-muted">
        We couldn&apos;t load the booking page. Please try again, or email{" "}
        <a href={`mailto:${site.email}`} className="link-gold font-semibold break-all">
          {site.email}
        </a>{" "}
        to book.
      </p>
      <button type="button" className="btn btn-primary" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
