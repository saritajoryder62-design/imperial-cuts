import { formatInTimeZone } from "date-fns-tz";
import { z } from "zod";
import { shopDate } from "@/lib/booking/time";
import { getCatalog, type Catalog } from "@/lib/catalog";
import { site } from "@/lib/site";
import type { Database } from "@/lib/supabase/database.types";
import type { StaffSession } from "./auth";
import {
  adminDayGrid,
  dayBounds,
  describeDay,
  isShopDate,
  mondayOf,
  addDaysTo,
  relativeWeek,
  weekOf,
  weekRangeLabel,
  type AdminSlot,
  type WeekDay,
} from "./time";

export type BookingStatus = Database["public"]["Enums"]["booking_status"];

export type AdminBooking = {
  id: string;
  barberId: string;
  serviceName: string;
  customerName: string;
  phone: string;
  email: string | null;
  notes: string | null;
  start: string;
  end: string;
  status: BookingStatus;
  source: string;
  /** Shop day, "yyyy-MM-dd". */
  date: string;
};

export type ClosedBlock = {
  id: string;
  barberId: string;
  start: string;
  end: string;
  reason: string | null;
};

export type DashboardStats = {
  bookingsToday: number;
  stillToCome: number;
  thisWeek: number;
  cancellationsWeek: number;
  onlineLast7: number;
  onlinePrev7: number;
};

/** Website analytics for the last 7 days, from the `admin_site_stats` database function. */
const analyticsSchema = z.object({
  visits_last_7: z.number(),
  visits_prev_7: z.number(),
  views_last_7: z.number(),
  views_prev_7: z.number(),
  daily: z.array(z.object({ date: z.string(), visits: z.number() })),
  top_pages: z.array(z.object({ path: z.string(), views: z.number() })),
  top_sources: z.array(z.object({ source: z.string(), visits: z.number() })),
});

export type SiteAnalytics = {
  visitsLast7: number;
  visitsPrev7: number;
  viewsLast7: number;
  viewsPrev7: number;
  /** One entry per day, oldest first. The last one is today. */
  daily: { date: string; visits: number }[];
  topPages: { path: string; views: number }[];
  topSources: { source: string; visits: number }[];
};

/** The dashboard's address bar settings: which week, day and barber. */
export type DashboardView = {
  week: string;
  day: string;
  barber: string | null;
};

export type DashboardData = {
  now: string;
  today: string;
  /** "Friday 20 November" */
  todayLabel: string;
  catalog: Pick<Catalog, "barbers" | "services" | "hoursByBarber" | "settings">;
  stats: DashboardStats;
  /** Null when the analytics could not be read. The rest of the dashboard still works. */
  analytics: SiteAnalytics | null;
  todayBookings: AdminBooking[];
  view: DashboardView;
  week: {
    days: WeekDay[];
    /** "23–29 November 2026" */
    label: string;
    /** "This week", "Next week", "Last week" or null. */
    relative: string | null;
    previous: string;
    next: string;
  };
  weekBookings: AdminBooking[];
  blocks: ClosedBlock[];
  closeOff: {
    barberId: string;
    day: WeekDay;
    slots: AdminSlot[];
    /** Day pills: Today, then the days of the week on screen. */
    choices: { date: string; label: string }[];
  } | null;
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Postgres and JavaScript write times differently; compare only this form. */
const iso = (value: string) => new Date(value).toISOString();

/** Reads ?week=, ?day= and ?barber=, falling back to this week, today and all barbers. */
export function resolveView(catalog: Catalog, searchParams: SearchParams, now: Date): DashboardView {
  const today = shopDate(now);
  const week = first(searchParams.week);
  const day = first(searchParams.day);
  const barber = first(searchParams.barber);
  return {
    week: mondayOf(isShopDate(week) ? week : today),
    day: isShopDate(day) ? day : today,
    barber: catalog.barbers.some((item) => item.id === barber) ? (barber as string) : null,
  };
}

/** Every shop day the dashboard needs bookings for. */
export function viewDates(view: DashboardView, now: Date): string[] {
  const dates = [shopDate(now), view.day, ...weekOf(view.week).map((item) => item.date)];
  return [...new Set(dates)].sort();
}

/**
 * Everything the dashboard shows, read as the signed-in staff member.
 * Nothing here is cached: bookings change all day.
 */
export async function loadDashboard(
  { db }: StaffSession,
  searchParams: SearchParams,
  now: Date,
): Promise<DashboardData> {
  const catalog = await getCatalog();
  const today = shopDate(now);
  const view = resolveView(catalog, searchParams, now);
  const dates = viewDates(view, now);
  const from = dayBounds(dates[0]).start.toISOString();
  const to = dayBounds(dates[dates.length - 1]).end.toISOString();

  const [statsRes, bookingsRes, blocksRes, analyticsRes] = await Promise.all([
    db.rpc("admin_stats", { p_date: today }),
    db
      .from("admin_bookings")
      .select(
        "id, barber_id, service_name, customer_name, customer_phone, customer_email, notes, starts_at, ends_at, status, source, local_date",
      )
      .in("local_date", dates)
      .neq("status", "cancelled")
      .order("starts_at"),
    db.from("time_blocks").select("id, barber_id, starts_at, ends_at, reason").lt("starts_at", to).gt("ends_at", from),
    db.rpc("admin_site_stats", { p_date: today }),
  ]);
  for (const res of [statsRes, bookingsRes, blocksRes]) {
    if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  }

  const bookings: AdminBooking[] = [];
  for (const row of bookingsRes.data ?? []) {
    if (!row.id || !row.barber_id || !row.starts_at || !row.ends_at || !row.status || !row.local_date) continue;
    bookings.push({
      id: row.id,
      barberId: row.barber_id,
      serviceName: row.service_name ?? "",
      customerName: row.customer_name ?? "",
      phone: row.customer_phone ?? "",
      email: row.customer_email,
      notes: row.notes,
      start: iso(row.starts_at),
      end: iso(row.ends_at),
      status: row.status,
      source: row.source ?? "online",
      date: row.local_date,
    });
  }

  const blocks: ClosedBlock[] = (blocksRes.data ?? []).map((row) => ({
    id: row.id,
    barberId: row.barber_id,
    start: iso(row.starts_at),
    end: iso(row.ends_at),
    reason: row.reason,
  }));

  const s = statsRes.data?.[0];
  const stats: DashboardStats = {
    bookingsToday: s?.bookings_today ?? 0,
    stillToCome: s?.still_to_come ?? 0,
    thisWeek: s?.this_week ?? 0,
    cancellationsWeek: s?.cancellations_week ?? 0,
    onlineLast7: s?.online_last_7 ?? 0,
    onlinePrev7: s?.online_prev_7 ?? 0,
  };

  const analytics = readAnalytics(analyticsRes);
  return buildDashboard(catalog, view, { stats, analytics, bookings, blocks }, now);
}

/** Analytics are an extra: log a problem and carry on, rather than break the dashboard. */
function readAnalytics(res: { data: unknown; error: { message: string } | null }): SiteAnalytics | null {
  if (res.error) {
    console.error("admin_site_stats failed:", res.error.message);
    return null;
  }
  const parsed = analyticsSchema.safeParse(res.data);
  if (!parsed.success) {
    console.error("admin_site_stats returned an unexpected shape:", parsed.error.message);
    return null;
  }
  const a = parsed.data;
  return {
    visitsLast7: a.visits_last_7,
    visitsPrev7: a.visits_prev_7,
    viewsLast7: a.views_last_7,
    viewsPrev7: a.views_prev_7,
    daily: a.daily,
    topPages: a.top_pages,
    topSources: a.top_sources,
  };
}

/**
 * Puts the dashboard together from rows already read. Kept apart from
 * loadDashboard so it has no database or login in it.
 */
export function buildDashboard(
  catalog: Catalog,
  view: DashboardView,
  rows: { stats: DashboardStats; analytics: SiteAnalytics | null; bookings: AdminBooking[]; blocks: ClosedBlock[] },
  now: Date,
): DashboardData {
  const { barbers, settings, hoursByBarber } = catalog;
  const { stats, analytics, bookings, blocks } = rows;
  const today = shopDate(now);
  const { week: monday, day, barber: barberFilter } = view;
  const days = weekOf(monday);

  const inWeek = new Set(days.map((item) => item.date));
  const closeOffBarber = barberFilter ?? barbers[0]?.id;
  let closeOff: DashboardData["closeOff"] = null;
  if (closeOffBarber) {
    const choices = [
      { date: today, label: "Today" },
      ...days.filter((item) => item.date !== today).map((item) => ({ date: item.date, label: item.chip })),
    ];
    if (!choices.some((choice) => choice.date === day)) choices.push({ date: day, label: describeDay(day).chip });

    closeOff = {
      barberId: closeOffBarber,
      day: describeDay(day),
      choices,
      slots: adminDayGrid(
        day,
        hoursByBarber[closeOffBarber],
        settings.slotIntervalMin,
        bookings.filter((item) => item.barberId === closeOffBarber && item.date === day),
        blocks.filter((item) => item.barberId === closeOffBarber),
        now,
      ),
    };
  }

  return {
    now: now.toISOString(),
    today,
    todayLabel: formatInTimeZone(now, site.timeZone, "EEEE d MMMM"),
    catalog: { barbers, services: catalog.services, hoursByBarber, settings },
    stats,
    analytics,
    todayBookings: bookings.filter((item) => item.date === today),
    view,
    week: {
      days,
      label: weekRangeLabel(monday),
      relative: relativeWeek(monday, now),
      previous: addDaysTo(monday, -7),
      next: addDaysTo(monday, 7),
    },
    weekBookings: bookings.filter(
      (item) => inWeek.has(item.date) && (!barberFilter || item.barberId === barberFilter),
    ),
    blocks,
    closeOff,
  };
}

/** Dashboard address with the given view settings, e.g. "/admin?week=2026-11-23#calendar". */
export function dashboardHref(view: DashboardView, change: Partial<DashboardView>, hash?: string): string {
  const next = { ...view, ...change };
  const params = new URLSearchParams();
  params.set("week", next.week);
  params.set("day", next.day);
  if (next.barber) params.set("barber", next.barber);
  return `/admin?${params.toString()}${hash ? `#${hash}` : ""}`;
}
