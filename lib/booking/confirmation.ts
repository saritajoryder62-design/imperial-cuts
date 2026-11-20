/** Cookie the booking action sets for the confirmation page. */
export const CONFIRMATION_COOKIE = "ic_booking";

export type ConfirmedBooking = {
  ref: string;
  serviceSlug: string;
  barberId: string;
  start: string;
};

/** Reads the cookie value back; null if it is missing or not ours. */
export function parseConfirmation(value: string | undefined): ConfirmedBooking | null {
  if (!value) return null;
  try {
    const data: unknown = JSON.parse(value);
    if (
      typeof data === "object" &&
      data !== null &&
      typeof (data as ConfirmedBooking).ref === "string" &&
      typeof (data as ConfirmedBooking).serviceSlug === "string" &&
      typeof (data as ConfirmedBooking).barberId === "string" &&
      typeof (data as ConfirmedBooking).start === "string" &&
      !Number.isNaN(Date.parse((data as ConfirmedBooking).start))
    ) {
      return data as ConfirmedBooking;
    }
  } catch {
    // Fall through: not valid JSON.
  }
  return null;
}
