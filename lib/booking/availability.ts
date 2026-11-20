import type { Catalog } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/server";
import { candidateSlots, upcomingDays, type Availability, type Slot } from "./time";

export { availabilityKey, type Availability } from "./time";

/**
 * Free and taken times for one barber and service over the booking window.
 *
 * The database decides what is free (`get_available_slots` leaves out
 * bookings, closed-off time and short-notice slots). The shop's full list
 * of start times is worked out here, so times the database left out can be
 * shown crossed out instead of disappearing. Never cached: it changes with
 * every booking.
 *
 * Returns null when the barber or service is not bookable.
 */
export async function loadAvailability(
  catalog: Catalog,
  barberId: string,
  serviceId: string,
  now: Date,
): Promise<Availability | null> {
  const service = catalog.services.find((item) => item.id === serviceId);
  const hours = catalog.hoursByBarber[barberId];
  if (!service || !hours) return null;

  const { settings } = catalog;
  const earliest = new Date(now.getTime() + settings.minNoticeMin * 60_000);
  const db = createPublicClient();

  const entries = await Promise.all(
    upcomingDays(now, settings.bookingWindowDays).map(async ({ date }): Promise<[string, Slot[]]> => {
      const candidates = candidateSlots(date, hours, service.durationMin, settings.slotIntervalMin, earliest);
      if (candidates.length === 0) return [date, []];

      const { data, error } = await db.rpc("get_available_slots", {
        p_barber_id: barberId,
        p_date: date,
        p_service_id: serviceId,
      });
      if (error) throw new Error(`Supabase: ${error.message}`);

      const free = new Set((data ?? []).map((ts) => new Date(ts).toISOString()));
      const slots: Slot[] = candidates.map((slot) => ({ ...slot, taken: !free.has(slot.start) }));

      // Safety net: never hide a time the database says is free.
      const known = new Set(slots.map((slot) => slot.start));
      for (const start of free) {
        if (!known.has(start)) {
          const extra = candidateSlots(date, hours, service.durationMin, 1, new Date(start)).find(
            (slot) => slot.start === start,
          );
          if (extra) slots.push({ ...extra, taken: false });
        }
      }
      slots.sort((a, b) => a.start.localeCompare(b.start));
      return [date, slots];
    }),
  );

  return Object.fromEntries(entries);
}
