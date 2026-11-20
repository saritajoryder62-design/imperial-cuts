"use server";

import { redirect } from "next/navigation";
import { availabilityKey, loadAvailability, type Availability } from "@/lib/booking/availability";
import { bookingSchema, firstErrors, type BookingFormState } from "@/lib/booking/schema";
import { getCatalog } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/server";

/** Free and taken times for a barber + service, for the time pills. */
export async function fetchAvailability(barberId: string, serviceId: string): Promise<Availability | null> {
  if (typeof barberId !== "string" || typeof serviceId !== "string") return null;
  return loadAvailability(await getCatalog(), barberId, serviceId, new Date());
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

/**
 * Saves a booking. The browser's checks are repeated here, and the
 * database checks the time again inside `create_booking`, so two people
 * can never book the same chair.
 */
export async function createBooking(formData: FormData): Promise<BookingFormState> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error) };

  const { serviceId, barberId, startsAt, name, phone, email, notes } = parsed.data;
  const catalog = await getCatalog();
  const service = catalog.services.find((item) => item.id === serviceId);
  const barber = catalog.barbers.find((item) => item.id === barberId);
  if (!service || !barber) {
    return { formError: "That service or barber is no longer available. Please choose again." };
  }

  const db = createPublicClient();
  const { data, error } = await db.rpc("create_booking", {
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
      const fresh = await loadAvailability(catalog, barber.id, service.id, new Date());
      return {
        fieldErrors: { startsAt: "Sorry, that time has just gone. Please pick another." },
        availability: fresh ? { key: availabilityKey(barber.id, service.id), data: fresh } : undefined,
      };
    }
    const known = Object.keys(DB_ERRORS).find((code) => error.message.includes(code));
    if (known) return DB_ERRORS[known];

    console.error("create_booking failed:", error);
    return { formError: "Something went wrong saving your booking. Please try again, or contact the shop." };
  }

  const booking = data?.[0];
  if (!booking) {
    return { formError: "Something went wrong saving your booking. Please try again, or contact the shop." };
  }

  const query = new URLSearchParams({
    ref: booking.id,
    service: service.slug,
    barber: barber.id,
    start: new Date(startsAt).toISOString(),
  });
  redirect(`/book/confirmed?${query}`);
}
