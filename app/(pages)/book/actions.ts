"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { availabilityKey, loadAvailability, type Availability } from "@/lib/booking/availability";
import { CONFIRMATION_COOKIE, type ConfirmedBooking } from "@/lib/booking/confirmation";
import { bookingSchema, firstErrors, type BookingFormState } from "@/lib/booking/schema";
import { getCatalog } from "@/lib/catalog";
import { servicePriceLabel } from "@/lib/data";
import { sendBookingEmails } from "@/lib/email";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * Free and taken times for a barber + service, for the time pills.
 * Returns null if the choice is not bookable or the database is unreachable.
 */
export async function fetchAvailability(barberId: string, serviceId: string): Promise<Availability | null> {
  if (typeof barberId !== "string" || typeof serviceId !== "string") return null;
  try {
    return await loadAvailability(await getCatalog(), barberId, serviceId, new Date());
  } catch (error) {
    console.error("fetchAvailability failed:", error);
    return null;
  }
}

/**
 * Error codes raised by the `create_booking` database function, as the
 * customer should read them.
 */
const DB_ERRORS: Record<string, BookingFormState> = {
  invalid_name: { fieldErrors: { name: "Enter your full name." } },
  invalid_phone: { fieldErrors: { phone: "Enter an NZ mobile number, e.g. 021 123 4567." } },
  invalid_email: { fieldErrors: { email: "Enter a valid email, or leave it blank." } },
  notes_too_long: { fieldErrors: { notes: "Keep notes under 500 characters." } },
  too_many_bookings: {
    formError: "You already have 3 upcoming bookings with us. Please contact the shop to book more.",
  },
};

const SAVE_FAILED: BookingFormState = {
  formError: "Something went wrong saving your booking. Please try again, or contact the shop.",
};

/**
 * Saves a booking. The browser's checks are repeated here, and the
 * database checks the time again inside `create_booking`, so two people
 * can never book the same chair.
 *
 * Problems come back as form state; this action never throws, so the
 * customer keeps what they typed.
 */
export async function createBooking(formData: FormData): Promise<BookingFormState> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error) };
  const { serviceId, barberId, startsAt, name, phone, email, notes } = parsed.data;

  let confirmed: ConfirmedBooking;
  try {
    const catalog = await getCatalog();
    const service = catalog.services.find((item) => item.id === serviceId);
    const barber = catalog.barbers.find((item) => item.id === barberId);
    if (!service || !barber) {
      return { formError: "That service or barber is no longer available. Please choose again." };
    }

    const { data, error } = await createPublicClient().rpc("create_booking", {
      p_barber_id: barber.id,
      p_service_id: service.id,
      p_starts_at: startsAt,
      p_name: name,
      p_phone: phone,
      p_email: email || undefined,
      p_notes: notes || undefined,
    });

    if (error) {
      if (error.message.includes("slot_unavailable")) {
        const fresh = await loadAvailability(catalog, barber.id, service.id, new Date()).catch(() => null);
        return {
          fieldErrors: { startsAt: "Sorry, that time has just gone. Please pick another." },
          availability: fresh ? { key: availabilityKey(barber.id, service.id), data: fresh } : undefined,
        };
      }
      const known = Object.keys(DB_ERRORS).find((code) => error.message.includes(code));
      if (known) return DB_ERRORS[known];
      console.error("create_booking failed:", error.code, error.message);
      return SAVE_FAILED;
    }

    const booking = data?.[0];
    if (!booking) return SAVE_FAILED;
    confirmed = {
      ref: booking.id,
      serviceSlug: service.slug,
      barberId: barber.id,
      start: new Date(startsAt).toISOString(),
    };

    // Sent after the response, so the customer is not kept waiting and a
    // Gmail problem cannot stop the booking going through.
    const emailDetails = {
      ref: booking.id,
      serviceName: service.name,
      priceLabel: servicePriceLabel(service),
      barberName: barber.name,
      start: confirmed.start,
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      notes,
      cancelPolicyHours: catalog.settings.cancelPolicyHours,
    };
    after(() => sendBookingEmails(emailDetails));
  } catch (error) {
    console.error("createBooking failed:", error);
    return SAVE_FAILED;
  }

  // The confirmation page reads this cookie, so a shared or made-up link
  // cannot show someone a booking that does not exist.
  (await cookies()).set(CONFIRMATION_COOKIE, JSON.stringify(confirmed), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/book/confirmed",
    maxAge: 60 * 60 * 24,
  });

  // Outside the try block: redirect() works by throwing.
  redirect("/book/confirmed");
}
