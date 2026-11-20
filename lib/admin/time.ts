/**
 * Date helpers for the admin panel. Like lib/booking/time.ts, a "date" is a
 * plain "yyyy-MM-dd" shop day in Pacific/Auckland, and times are ISO strings.
 */
import { addDays } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { noonUtc, shopDate, weekdayOf } from "@/lib/booking/time";
import type { WeekHours } from "@/lib/data";
import { site } from "@/lib/site";

const TZ = site.timeZone;

export type WeekDay = {
  date: string;
  /** "Mon" */
  weekday: string;
  /** "23 Nov" */
  dayMonth: string;
  /** "Mon 23" */
  chip: string;
  /** "Monday 23 November" */
  fullLabel: string;
};

/** One pill in the "Close off time" panel. */
export type AdminSlot = {
  start: string;
  end: string;
  /** "9:00" */
  label: string;
  /** "9:00am" */
  fullLabel: string;
  state: "open" | "closed" | "booked";
  /** Already over, so there is nothing to close. */
  past: boolean;
};

/** True for a real calendar date written "yyyy-MM-dd". */
export function isShopDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return noonUtc(value).toISOString().slice(0, 10) === value;
}

export function addDaysTo(date: string, days: number): string {
  return addDays(noonUtc(date), days).toISOString().slice(0, 10);
}

/** The Monday on or before a date. */
export function mondayOf(date: string): string {
  return addDaysTo(date, -((weekdayOf(date) + 6) % 7));
}

export function describeDay(date: string): WeekDay {
  const noon = noonUtc(date);
  return {
    date,
    weekday: formatInTimeZone(noon, "UTC", "EEE"),
    dayMonth: formatInTimeZone(noon, "UTC", "d MMM"),
    chip: formatInTimeZone(noon, "UTC", "EEE d"),
    fullLabel: formatInTimeZone(noon, "UTC", "EEEE d MMMM"),
  };
}

/** Monday to Sunday. */
export function weekOf(monday: string): WeekDay[] {
  return Array.from({ length: 7 }, (_, i) => describeDay(addDaysTo(monday, i)));
}

/** "23–29 November 2026", or "30 November – 6 December 2026" across months. */
export function weekRangeLabel(monday: string): string {
  const start = noonUtc(monday);
  const end = noonUtc(addDaysTo(monday, 6));
  const fmt = (date: Date, pattern: string) => formatInTimeZone(date, "UTC", pattern);
  if (fmt(start, "yyyy-MM") === fmt(end, "yyyy-MM")) {
    return `${fmt(start, "d")}–${fmt(end, "d MMMM yyyy")}`;
  }
  if (fmt(start, "yyyy") === fmt(end, "yyyy")) {
    return `${fmt(start, "d MMMM")} – ${fmt(end, "d MMMM yyyy")}`;
  }
  return `${fmt(start, "d MMMM yyyy")} – ${fmt(end, "d MMMM yyyy")}`;
}

/** "This week", "Next week" or "Last week" when it applies. */
export function relativeWeek(monday: string, now: Date): string | null {
  const thisMonday = mondayOf(shopDate(now));
  if (monday === thisMonday) return "This week";
  if (monday === addDaysTo(thisMonday, 7)) return "Next week";
  if (monday === addDaysTo(thisMonday, -7)) return "Last week";
  return null;
}

/** Midnight to midnight on a shop day, as instants. */
export function dayBounds(date: string): { start: Date; end: Date } {
  return {
    start: fromZonedTime(`${date}T00:00:00`, TZ),
    end: fromZonedTime(`${addDaysTo(date, 1)}T00:00:00`, TZ),
  };
}

/** Opening and closing time on a shop day, or null when closed. */
export function openingWindow(date: string, hours: WeekHours | undefined): { start: Date; end: Date } | null {
  const day = hours?.[weekdayOf(date)];
  if (!day) return null;
  return {
    start: fromZonedTime(`${date}T${day.open}:00`, TZ),
    end: fromZonedTime(`${date}T${day.close}:00`, TZ),
  };
}

/** "9:00am" */
export function timeLabel(iso: string | Date): string {
  return formatInTimeZone(new Date(iso), TZ, "h:mmaaa");
}

/** "9:00" */
export function shortTime(iso: string | Date): string {
  return formatInTimeZone(new Date(iso), TZ, "h:mm");
}

/** "09:05", for <input type="time">. */
export function inputTime(iso: string | Date): string {
  return formatInTimeZone(new Date(iso), TZ, "HH:mm");
}

/** A shop date and "HH:mm" time as an instant. */
export function zonedInstant(date: string, time: string): Date {
  return fromZonedTime(`${date}T${time}:00`, TZ);
}

type Range = { start: string; end: string };

const overlaps = (a: Range, b: Range) => a.start < b.end && b.start < a.end;

/**
 * The time pills for one barber's day. A pill starts every `intervalMin`
 * minutes from opening time and the last one is cut short at closing
 * time, so together they cover the whole day. The database function
 * `set_day_closures` builds the same grid, so the two must match.
 */
export function adminDayGrid(
  date: string,
  hours: WeekHours | undefined,
  intervalMin: number,
  bookings: Range[],
  blocks: Range[],
  now: Date,
): AdminSlot[] {
  const window = openingWindow(date, hours);
  if (!window) return [];

  const slots: AdminSlot[] = [];
  const close = window.end.getTime();
  for (let t = window.start.getTime(); t < close; t += intervalMin * 60_000) {
    const range = {
      start: new Date(t).toISOString(),
      end: new Date(Math.min(t + intervalMin * 60_000, close)).toISOString(),
    };
    slots.push({
      ...range,
      label: shortTime(range.start),
      fullLabel: timeLabel(range.start),
      state: bookings.some((item) => overlaps(item, range))
        ? "booked"
        : blocks.some((item) => overlaps(item, range))
          ? "closed"
          : "open",
      past: new Date(range.end).getTime() <= now.getTime(),
    });
  }
  return slots;
}

/** Does a set of closed ranges cover the whole opening window? */
export function coversWindow(blocks: Range[], window: { start: Date; end: Date }): boolean {
  const sorted = [...blocks].sort((a, b) => a.start.localeCompare(b.start));
  let reached = window.start.getTime();
  for (const block of sorted) {
    if (new Date(block.start).getTime() > reached) break;
    reached = Math.max(reached, new Date(block.end).getTime());
  }
  return reached >= window.end.getTime();
}
