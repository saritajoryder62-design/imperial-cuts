/**
 * Date and slot helpers for bookings. Every time is Pacific/Auckland, even
 * when the server runs in UTC (Vercel does).
 *
 * A "date" here is a plain "yyyy-MM-dd" string for a shop day. A slot start
 * is an ISO string in UTC, which is what the `bookings.starts_at` column stores.
 */
import { addDays } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import type { WeekHours } from "@/lib/data";
import { site } from "@/lib/site";

const TZ = site.timeZone;

export type BookingDay = {
  date: string;
  /** "Thu" */
  weekday: string;
  /** "12" */
  dayOfMonth: string;
  /** "Thursday 12 November", for screen readers. */
  fullLabel: string;
};

export type Slot = {
  /** ISO start time in UTC. */
  start: string;
  /** "9:00", as shown on the time pills. */
  label: string;
  /** "9:00am", read out by screen readers. */
  fullLabel: string;
  /** Already booked, or closed off by the shop. */
  taken: boolean;
};

/** Time pills for each bookable day, keyed by "yyyy-MM-dd". */
export type Availability = Record<string, Slot[]>;

/** Cache key for one barber + service pair. */
export const availabilityKey = (barberId: string, serviceId: string) => `${barberId}:${serviceId}`;

/** Labels for one start time. */
export function slotLabels(startIso: string): Omit<Slot, "taken"> {
  const start = new Date(startIso);
  return {
    start: start.toISOString(),
    label: formatInTimeZone(start, TZ, "h:mm"),
    fullLabel: formatInTimeZone(start, TZ, "h:mmaaa"),
  };
}

/** Noon UTC on a shop date. Safe for weekday maths: no DST edge nearby. */
export function noonUtc(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function weekdayOf(date: string): number {
  return noonUtc(date).getUTCDay();
}

/** Today's shop date, "yyyy-MM-dd". */
export function shopDate(now: Date): string {
  return formatInTimeZone(now, TZ, "yyyy-MM-dd");
}

/** The next `count` shop days, starting today. */
export function upcomingDays(now: Date, count: number): BookingDay[] {
  const today = noonUtc(shopDate(now));
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i);
    return {
      date: day.toISOString().slice(0, 10),
      weekday: formatInTimeZone(day, "UTC", "EEE"),
      dayOfMonth: formatInTimeZone(day, "UTC", "d"),
      fullLabel: formatInTimeZone(day, "UTC", "EEEE d MMMM"),
    };
  });
}

/**
 * Every start time the shop could offer on a day, before bookings and
 * closed-off time are taken out. This mirrors the database function
 * `get_available_slots`: starts every `intervalMin` from opening time, the
 * service must finish by closing time, and nothing earlier than `earliest`.
 */
export function candidateSlots(
  date: string,
  hours: WeekHours,
  durationMin: number,
  intervalMin: number,
  earliest: Date,
): Omit<Slot, "taken">[] {
  const day = hours[weekdayOf(date)];
  if (!day) return [];

  const open = fromZonedTime(`${date}T${day.open}:00`, TZ).getTime();
  const lastStart = fromZonedTime(`${date}T${day.close}:00`, TZ).getTime() - durationMin * 60_000;

  const slots: Omit<Slot, "taken">[] = [];
  for (let t = open; t <= lastStart; t += intervalMin * 60_000) {
    if (t >= earliest.getTime()) slots.push(slotLabels(new Date(t).toISOString()));
  }
  return slots;
}

/** "Thu 12 Nov, 11:15am" */
export function formatSlotShort(startIso: string): string {
  return formatInTimeZone(new Date(startIso), TZ, "EEE d MMM, h:mmaaa");
}

/** "Thursday 12 November, 11:15am" */
export function formatSlotLong(startIso: string): string {
  return formatInTimeZone(new Date(startIso), TZ, "EEEE d MMMM, h:mmaaa");
}

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "09:00" -> "9am", "17:30" -> "5:30pm" */
function prettyTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour}${suffix}` : `${hour}:${String(m).padStart(2, "0")}${suffix}`;
}

/**
 * Opening hours as short lines, with days that share hours grouped:
 * [{ days: "Mon–Sat", hours: "9am–5pm" }, { days: "Sun", hours: "Closed" }].
 */
export function openingHoursLines(hours: WeekHours): { days: string; hours: string }[] {
  const keyOf = (weekday: number) => {
    const day = hours[weekday];
    return day ? `${day.open}-${day.close}` : "closed";
  };

  const lines: { days: string; hours: string }[] = [];
  let groupStart = 0;
  for (let i = 1; i <= WEEK_ORDER.length; i++) {
    if (i === WEEK_ORDER.length || keyOf(WEEK_ORDER[i]) !== keyOf(WEEK_ORDER[groupStart])) {
      const first = WEEK_ORDER[groupStart];
      const last = WEEK_ORDER[i - 1];
      const day = hours[first];
      lines.push({
        days: first === last ? DAY_SHORT[first] : `${DAY_SHORT[first]}–${DAY_SHORT[last]}`,
        hours: day ? `${prettyTime(day.open)}–${prettyTime(day.close)}` : "Closed",
      });
      groupStart = i;
    }
  }
  return lines;
}
