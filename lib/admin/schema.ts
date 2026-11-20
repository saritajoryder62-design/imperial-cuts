import { z } from "zod";
import { normaliseNzMobile } from "@/lib/booking/schema";
import { isShopDate } from "./time";

/** Result of an admin action, as the screen shows it. */
export type ActionResult = { ok: true } | { ok: false; error: string };

export type LoginState = { error?: string; email?: string };

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "Enter your email address." })),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const bookingStatusSchema = z.object({
  bookingId: z.uuid(),
  status: z.enum(["booked", "done", "no_show", "cancelled"]),
});

const shopDate = z.string().refine(isShopDate, "Pick a date.");

export const closuresSchema = z.object({
  barberId: z.uuid(),
  date: shopDate,
  close: z.array(z.iso.datetime()).max(200),
  open: z.array(z.iso.datetime()).max(200),
  wholeDay: z.boolean(),
  reason: z.string().trim().max(120, "Keep the reason under 120 characters."),
});

/** Walk-in and phone bookings typed in by staff. */
export const adminBookingSchema = z.object({
  serviceId: z.uuid({ error: "Choose a service." }),
  barberId: z.uuid({ error: "Choose a barber." }),
  date: shopDate,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a time."),
  source: z.enum(["walk_in", "phone"]),
  name: z.string().trim().min(2, "Enter the client's name.").max(80, "That name is too long."),
  // Optional: a walk-in may not leave a number.
  phone: z
    .string()
    .trim()
    .transform(normaliseNzMobile)
    .refine((value) => value === "" || /^\+?\d{7,15}$/.test(value), "Enter a phone number, or leave it blank."),
  notes: z.string().trim().max(500, "Keep notes under 500 characters."),
});

export type AdminBookingField = keyof z.infer<typeof adminBookingSchema>;
export type AdminBookingState = { ok?: boolean; error?: string; fieldErrors?: Partial<Record<AdminBookingField, string>> };
