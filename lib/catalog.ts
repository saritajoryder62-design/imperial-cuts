import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import type { Barber, Service, WeekHours } from "@/lib/data";

export type ShopSettings = {
  slotIntervalMin: number;
  bookingWindowDays: number;
  minNoticeMin: number;
  cancelPolicyHours: number;
  latePolicyMin: number;
};

export type Catalog = {
  barbers: Barber[];
  services: Service[];
  hoursByBarber: Record<string, WeekHours>;
  /** The first barber's hours, shown as the shop's opening hours. */
  shopHours: WeekHours;
  settings: ShopSettings;
};

/** Tag to pass to updateTag() once the admin panel can edit this data. */
export const CATALOG_TAG = "catalog";

/** "09:00:00" -> "09:00" */
const hhmm = (time: string) => time.slice(0, 5);

/**
 * Barbers, services, opening hours and booking settings from Supabase.
 * Cached for an hour so pages stay fast; bookings are never cached.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const db = createPublicClient();
  const [barbersRes, servicesRes, hoursRes, settingsRes] = await Promise.all([
    db.from("barbers").select("id, name, role_title, bio, photo_url").eq("active", true).order("sort"),
    db
      .from("services")
      .select("id, slug, name, description, price_cents, price_is_from, duration_min")
      .eq("active", true)
      .order("sort"),
    db.from("opening_hours").select("barber_id, weekday, open_time, close_time"),
    db.from("site_settings").select("*").maybeSingle(),
  ]);

  for (const res of [barbersRes, servicesRes, hoursRes, settingsRes]) {
    if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  }

  const barbers: Barber[] = (barbersRes.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role_title ?? "",
    bio: row.bio ?? "",
    photoUrl: row.photo_url,
  }));

  const services: Service[] = (servicesRes.data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    priceCents: row.price_cents,
    priceFrom: row.price_is_from,
    durationMin: row.duration_min,
  }));

  const hoursByBarber: Record<string, WeekHours> = {};
  for (const barber of barbers) {
    hoursByBarber[barber.id] = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };
  }
  for (const row of hoursRes.data ?? []) {
    const week = hoursByBarber[row.barber_id];
    if (week && row.open_time && row.close_time) {
      week[row.weekday] = { open: hhmm(row.open_time), close: hhmm(row.close_time) };
    }
  }

  const s = settingsRes.data;
  const settings: ShopSettings = {
    slotIntervalMin: s?.slot_interval_min ?? 45,
    bookingWindowDays: s?.booking_window_days ?? 14,
    minNoticeMin: s?.min_notice_min ?? 60,
    cancelPolicyHours: s?.cancel_policy_hours ?? 24,
    latePolicyMin: s?.late_policy_min ?? 10,
  };

  return {
    barbers,
    services,
    hoursByBarber,
    shopHours: barbers[0] ? hoursByBarber[barbers[0].id] : {},
    settings,
  };
}

/** Cancellation policy text, built from the shop's settings. */
export function cancellationPolicyText(settings: ShopSettings): string {
  // TODO(client): confirm the no-show rule in brackets.
  return `Please cancel or reschedule at least ${settings.cancelPolicyHours} hours ahead. Arriving more than ${settings.latePolicyMin} minutes late may mean a shorter service or rebooking. Repeated no-shows may need to [pay a deposit / book in person].`;
}
