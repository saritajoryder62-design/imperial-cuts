/**
 * Booking emails, sent through the shop's Gmail account (SMTP with an app
 * password). Server-only: the password must never reach the browser.
 *
 * Needs GMAIL_USER and GMAIL_APP_PASSWORD in the environment. If either is
 * missing, emails are skipped with a log line and bookings still work.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { formatSlotLong } from "@/lib/booking/time";
import { site } from "@/lib/site";

export type BookingEmailDetails = {
  ref: string;
  serviceName: string;
  priceLabel: string;
  barberName: string;
  start: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  cancelPolicyHours: number;
};

let transport: Transporter | null = null;

function getTransport(): Transporter | null {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  transport ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  return transport;
}

/** Customer text goes into HTML, so escape it. */
function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function detailsTable(rows: [string, string][]): string {
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#666">${escapeHtml(label)}</td>` +
        `<td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td></tr>`,
    )
    .join("");
  return `<table style="border-collapse:collapse;font-size:15px">${cells}</table>`;
}

function detailsText(rows: [string, string][]): string {
  return rows.map(([label, value]) => `${label}: ${value}`).join("\n");
}

/**
 * Sends the customer confirmation (only if they gave an email) and the
 * shop's new-booking notice. Never throws: a failed email must not undo
 * or hide a booking that has already been saved.
 */
export async function sendBookingEmails(booking: BookingEmailDetails): Promise<void> {
  const mailer = getTransport();
  if (!mailer) {
    console.warn("Booking emails skipped: GMAIL_USER or GMAIL_APP_PASSWORD is not set.");
    return;
  }

  const from = `"${site.name}" <${process.env.GMAIL_USER}>`;
  const shopInbox = process.env.GMAIL_USER as string;
  const when = formatSlotLong(booking.start);
  const ref = booking.ref.slice(0, 8).toUpperCase();
  const address = `${site.address}, ${site.town}`;

  const bookingRows: [string, string][] = [
    ["Service", booking.serviceName],
    ["Barber", booking.barberName],
    ["When", when],
    ["Price", booking.priceLabel],
    ["Reference", ref],
  ];

  const sends: Promise<unknown>[] = [];

  if (booking.customerEmail) {
    const rows: [string, string][] = [...bookingRows, ["Where", address]];
    const policy =
      `Need to change it? Please cancel or reschedule at least ${booking.cancelPolicyHours} hours ahead ` +
      `by replying to this email or contacting us through our website.`;
    sends.push(
      mailer.sendMail({
        from,
        to: booking.customerEmail,
        subject: `You're booked in at ${site.name}: ${when}`,
        text:
          `Hi ${booking.customerName},\n\nYou're booked in at ${site.name}.\n\n` +
          `${detailsText(rows)}\n\nPay in shop: cash or EFTPOS.\n\n${policy}\n\nSee you soon,\n${site.name}`,
        html:
          `<p>Hi ${escapeHtml(booking.customerName)},</p>` +
          `<p>You're booked in at <strong>${escapeHtml(site.name)}</strong>.</p>` +
          detailsTable(rows) +
          `<p>Pay in shop: cash or EFTPOS.</p>` +
          `<p>${escapeHtml(policy)}</p>` +
          `<p>See you soon,<br>${escapeHtml(site.name)}</p>`,
      }),
    );
  }

  const customerRows: [string, string][] = [
    ["Name", booking.customerName],
    ["Mobile", booking.customerPhone],
    ["Email", booking.customerEmail || "(not given)"],
    ["Notes", booking.notes || "(none)"],
  ];
  sends.push(
    mailer.sendMail({
      from,
      to: shopInbox,
      // Replying to the notice goes straight to the customer, if they gave an email.
      replyTo: booking.customerEmail || undefined,
      subject: `New booking: ${booking.customerName}, ${when}`,
      text: `New online booking.\n\n${detailsText(bookingRows)}\n\n${detailsText(customerRows)}`,
      html: `<p>New online booking.</p>${detailsTable(bookingRows)}<br>${detailsTable(customerRows)}`,
    }),
  );

  const results = await Promise.allSettled(sends);
  for (const result of results) {
    if (result.status === "rejected") console.error("Booking email failed:", result.reason);
  }
}

export type ContactEmailDetails = {
  name: string;
  email: string;
  phone: string;
  topicLabel: string;
  message: string;
};

/**
 * Sends a website contact enquiry to the shop's inbox (`GMAIL_USER`).
 * Returns `true` when delivered, `false` when mail is unconfigured or fails.
 */
export async function sendContactEmail(enquiry: ContactEmailDetails): Promise<boolean> {
  const mailer = getTransport();
  const shopInbox = process.env.GMAIL_USER;
  if (!mailer || !shopInbox) {
    console.warn("Contact email skipped: GMAIL_USER or GMAIL_APP_PASSWORD is not set.");
    return false;
  }

  const from = `"${site.name}" <${shopInbox}>`;
  const rows: [string, string][] = [
    ["Topic", enquiry.topicLabel],
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || "(not given)"],
  ];

  const htmlMessage = escapeHtml(enquiry.message).replaceAll("\n", "<br>");

  try {
    await mailer.sendMail({
      from,
      to: shopInbox,
      replyTo: enquiry.email,
      subject: `[${site.name}] ${enquiry.topicLabel}: ${enquiry.name}`,
      text: `New website enquiry.\n\n${detailsText(rows)}\n\nMessage:\n${enquiry.message}`,
      html:
        `<p>New website enquiry.</p>${detailsTable(rows)}` +
        `<p style="margin-top:16px"><strong>Message</strong></p>` +
        `<p style="white-space:pre-line">${htmlMessage}</p>`,
    });
    return true;
  } catch (error) {
    console.error("Contact email failed:", error);
    return false;
  }
}
