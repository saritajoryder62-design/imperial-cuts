"use client";

import { useState, useTransition } from "react";
import { setBookingStatus } from "@/app/admin/actions";
import type { BookingStatus } from "@/lib/admin/dashboard";

const small =
  "inline-flex min-h-11 items-center rounded-full border px-4 text-xs font-semibold tracking-[0.08em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const plain = `${small} border-border-strong text-text-body hover:border-gold hover:text-gold`;
const danger = `${small} border-danger/60 text-danger hover:bg-danger hover:text-ink`;

/**
 * Mark done / no-show / cancel for one booking, with Undo for the first two.
 * Cancelling asks once more, because it frees the time for online booking.
 */
export function BookingActions({
  bookingId,
  status,
  customer,
}: {
  bookingId: string;
  status: BookingStatus;
  customer: string;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();

  function change(next: BookingStatus) {
    setError(undefined);
    startTransition(async () => {
      const result = await setBookingStatus(bookingId, next);
      if (!result.ok) setError(result.error);
      setConfirming(false);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      {status === "booked" && !confirming && (
        <>
          <button type="button" className={plain} disabled={pending} onClick={() => change("done")}>
            Done<span className="sr-only">: {customer}</span>
          </button>
          <button type="button" className={plain} disabled={pending} onClick={() => change("no_show")}>
            No-show<span className="sr-only">: {customer}</span>
          </button>
          <button type="button" className={plain} disabled={pending} onClick={() => setConfirming(true)}>
            Cancel<span className="sr-only"> booking: {customer}</span>
          </button>
        </>
      )}
      {status === "booked" && confirming && (
        <>
          <span className="text-[13px] text-text-muted">Cancel this booking?</span>
          <button type="button" className={danger} disabled={pending} onClick={() => change("cancelled")} autoFocus>
            Yes, cancel
          </button>
          <button type="button" className={plain} disabled={pending} onClick={() => setConfirming(false)}>
            Keep it
          </button>
        </>
      )}
      {(status === "done" || status === "no_show") && (
        <button type="button" className={plain} disabled={pending} onClick={() => change("booked")}>
          Undo<span className="sr-only">: {customer}</span>
        </button>
      )}
      {pending && (
        <span role="status" className="text-[13px] text-text-faint">
          Saving…
        </span>
      )}
      {error && (
        <span role="alert" className="text-[13px] text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
