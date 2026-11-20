import { z } from "zod";
import type { Availability } from "./time";

/** Removes spaces, dashes, dots and brackets: "021 123-4567" -> "0211234567". */
export function normaliseNzMobile(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

/**
 * NZ mobiles start 02 and have 8 to 10 digits after the 0,
 * or +64 2... in international form.
 */
const NZ_MOBILE = /^(?:\+?64|0)2\d{7,9}$/;

export const bookingSchema = z.object({
  serviceId: z.string().min(1, "Choose a service."),
  barberId: z.string().min(1, "Choose a barber."),
  startsAt: z.iso.datetime({ error: "Pick a day and time." }),
  name: z.string().trim().min(2, "Enter your full name.").max(80, "That name is too long."),
  phone: z
    .string()
    .trim()
    .transform(normaliseNzMobile)
    .refine((value) => NZ_MOBILE.test(value), "Enter an NZ mobile number, e.g. 021 123 4567."),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((value) => value === "" || z.email().safeParse(value).success, "Enter a valid email, or leave it blank."),
  notes: z.string().trim().max(500, "Keep notes under 500 characters."),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export type BookingField = keyof BookingInput;
export type FieldErrors = Partial<Record<BookingField, string>>;

export type BookingFormState = {
  fieldErrors?: FieldErrors;
  formError?: string;
  /** Fresh times, sent back when the chosen time was taken meanwhile. */
  availability?: { key: string; data: Availability };
};

/** First message for each field, from a failed parse. */
export function firstErrors(error: z.ZodError<BookingInput>): FieldErrors {
  const all = z.flattenError(error).fieldErrors as Partial<Record<BookingField, string[]>>;
  const result: FieldErrors = {};
  for (const key of Object.keys(all) as BookingField[]) {
    const message = all[key]?.[0];
    if (message) result[key] = message;
  }
  return result;
}
