"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/admin/auth";
import {
  adminBookingSchema,
  bookingStatusSchema,
  closuresSchema,
  type ActionResult,
  type AdminBookingField,
  type AdminBookingState,
} from "@/lib/admin/schema";
import { zonedInstant } from "@/lib/admin/time";
import { getCatalog } from "@/lib/catalog";
import { createSessionClient } from "@/lib/supabase/session";

/*
 * Admin actions. Each one checks the login again with requireStaff(): a
 * hidden button is not a lock, because anyone can send the same request.
 * The database checks again too (its functions refuse non-staff).
 */

const failed = (error: string): ActionResult => ({ ok: false, error });

export async function signOut() {
  const db = await createSessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

/** Marks a booking done, no-show or cancelled, or back to booked ("Undo"). */
export async function setBookingStatus(bookingId: string, status: string): Promise<ActionResult> {
  const parsed = bookingStatusSchema.safeParse({ bookingId, status });
  if (!parsed.success) return failed("That booking couldn't be updated.");

  const { db } = await requireStaff();
  const { error } = await db.rpc("set_booking_status", {
    p_booking_id: parsed.data.bookingId,
    p_status: parsed.data.status,
  });
  if (error) {
    if (error.message.includes("booking_not_found")) return failed("That booking no longer exists.");
    if (error.message.includes("slot_unavailable")) return failed("Someone else has booked that time since.");
    console.error("set_booking_status failed:", error.code, error.message);
    return failed("Couldn't update the booking. Please try again.");
  }
  refresh();
  return { ok: true };
}

const CLOSURE_ERRORS: Record<string, string> = {
  shop_closed: "The shop is closed that day, so there is nothing to close off.",
  invalid_slot: "The opening hours have changed. Reload the page and try again.",
  reason_too_long: "Keep the reason under 120 characters.",
};

/** Saves the "Close off time" panel for one barber and day. */
export async function saveClosures(input: {
  barberId: string;
  date: string;
  close: string[];
  open: string[];
  wholeDay: boolean;
  reason: string;
}): Promise<ActionResult> {
  const parsed = closuresSchema.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Those changes couldn't be saved.");

  const { db } = await requireStaff();
  const { barberId, date, close, open, wholeDay, reason } = parsed.data;
  const { error } = await db.rpc("set_day_closures", {
    p_barber_id: barberId,
    p_date: date,
    p_close: close,
    p_open: open,
    p_whole_day: wholeDay,
    p_reason: reason || undefined,
  });
  if (error) {
    const known = Object.keys(CLOSURE_ERRORS).find((code) => error.message.includes(code));
    if (known) return failed(CLOSURE_ERRORS[known]);
    console.error("set_day_closures failed:", error.code, error.message);
    return failed("Couldn't save the changes. Please try again.");
  }
  refresh();
  return { ok: true };
}

/** Adds a walk-in or phone booking. Staff can book any time, even at short notice. */
export async function createAdminBooking(formData: FormData): Promise<AdminBookingState> {
  const parsed = adminBookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const all = z.flattenError(parsed.error).fieldErrors as Partial<Record<AdminBookingField, string[]>>;
    const fieldErrors: AdminBookingState["fieldErrors"] = {};
    for (const key of Object.keys(all) as AdminBookingField[]) fieldErrors[key] = all[key]?.[0];
    return { fieldErrors };
  }

  const { db } = await requireStaff();
  const { serviceId, barberId, date, time, source, name, phone, notes } = parsed.data;
  const catalog = await getCatalog();
  const service = catalog.services.find((item) => item.id === serviceId);
  const barber = catalog.barbers.find((item) => item.id === barberId);
  if (!service) return { fieldErrors: { serviceId: "Choose a service." } };
  if (!barber) return { fieldErrors: { barberId: "Choose a barber." } };

  const start = zonedInstant(date, time);
  const end = new Date(start.getTime() + service.durationMin * 60_000);
  const { error } = await db.from("bookings").insert({
    barber_id: barber.id,
    service_id: service.id,
    starts_at: start.toISOString(),
    ends_at: end.toISOString(),
    price_cents_at_booking: service.priceCents,
    customer_name: name,
    customer_phone: phone,
    notes: notes || null,
    source,
  });

  if (error) {
    // 23P01: the database's no-overlap rule for each barber's chair.
    if (error.code === "23P01") {
      return { fieldErrors: { time: `That overlaps another booking for ${barber.name}. Pick another time.` } };
    }
    console.error("admin booking insert failed:", error.code, error.message);
    return { error: "Couldn't save the booking. Please try again." };
  }

  refresh();
  return { ok: true };
}
