import { z } from "zod";

export const CONTACT_TOPICS = [
  { value: "general", label: "General enquiry" },
  { value: "booking", label: "Bookings & appointments" },
  { value: "collaboration", label: "Collaboration" },
  { value: "barber", label: "Barber application" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

const TOPIC_VALUES = CONTACT_TOPICS.map((item) => item.value) as [ContactTopic, ...ContactTopic[]];

export function resolveContactTopic(raw: string | string[] | undefined): ContactTopic {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return TOPIC_VALUES.includes(value as ContactTopic) ? (value as ContactTopic) : "general";
}

export function contactTopicLabel(topic: ContactTopic): string {
  return CONTACT_TOPICS.find((item) => item.value === topic)?.label ?? "General enquiry";
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "That name is too long."),
  email: z.string().trim().max(120, "That email is too long.").pipe(z.email({ error: "Enter a valid email address." })),
  phone: z.string().trim().max(30, "That phone number is too long.").optional().default(""),
  topic: z.enum(TOPIC_VALUES).default("general"),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message (at least 10 characters).")
    .max(2000, "Keep your message under 2000 characters."),
  website: z.string().optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = Exclude<keyof ContactInput, "website">;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactFormState = {
  status: "idle" | "sent" | "error";
  fieldErrors?: ContactFieldErrors;
  formError?: string;
};

/** First message for each field, from a failed parse. */
export function firstContactErrors(error: z.ZodError<ContactInput>): ContactFieldErrors {
  const all = z.flattenError(error).fieldErrors as Partial<Record<ContactField, string[]>>;
  const result: ContactFieldErrors = {};
  for (const key of Object.keys(all) as ContactField[]) {
    const message = all[key]?.[0];
    if (message) result[key] = message;
  }
  return result;
}
