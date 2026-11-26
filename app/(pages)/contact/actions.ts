"use server";

import { headers } from "next/headers";
import {
  contactSchema,
  contactTopicLabel,
  firstContactErrors,
  type ContactFormState,
} from "@/lib/contact/schema";
import { sendContactEmail } from "@/lib/email";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recentByIp = new Map<string, number[]>();

async function isRateLimited(): Promise<boolean> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headerStore.get("x-real-ip")?.trim() || "unknown";
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    recentByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentByIp.set(ip, recent);
  return false;
}

/**
 * Validates and emails a website contact enquiry to the shop inbox without
 * exposing the shop's email address to the browser.
 */
export async function submitContactEnquiry(formData: FormData): Promise<ContactFormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: firstContactErrors(parsed.error) };
  }

  const { name, email, phone, topic, message, website } = parsed.data;

  // Honeypot: bots filling the hidden field get a quiet success response.
  if (website.trim() !== "") {
    return { status: "sent" };
  }

  if (await isRateLimited()) {
    return {
      status: "error",
      formError: "You've sent several enquiries recently. Please wait a few minutes and try again.",
    };
  }

  const delivered = await sendContactEmail({
    name,
    email,
    phone,
    topicLabel: contactTopicLabel(topic),
    message,
  });

  if (!delivered) {
    return {
      status: "error",
      formError: "Couldn't send your enquiry just now. Please try again in a moment.",
    };
  }

  return { status: "sent" };
}
