"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { submitContactEnquiry } from "@/app/(pages)/contact/actions";
import { CheckCircleIcon } from "@/components/icons";
import {
  CONTACT_TOPICS,
  contactSchema,
  firstContactErrors,
  type ContactField,
  type ContactFieldErrors,
  type ContactTopic,
} from "@/lib/contact/schema";

const FIELD_ORDER: ContactField[] = ["topic", "name", "email", "phone", "message"];

export function ContactForm({ initialTopic = "general" }: { initialTopic?: ContactTopic }) {
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [fields, setFields] = useState({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [submitting, startSubmitting] = useTransition();

  function clearError(field: ContactField) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const parsed = contactSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
      showErrors(form, firstContactErrors(parsed.error));
      return;
    }

    setErrors({});
    setFormError(undefined);
    startSubmitting(async () => {
      try {
        const result = await submitContactEnquiry(formData);
        if (result.status === "sent") {
          setSent(true);
          return;
        }
        setFormError(result.formError);
        if (result.fieldErrors) showErrors(form, result.fieldErrors);
      } catch {
        setFormError("Couldn't send your enquiry just now. Please try again in a moment.");
      }
    });
  }

  function showErrors(form: HTMLFormElement, found: ContactFieldErrors) {
    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  }

  function resetForm() {
    setFields({ name: "", email: "", phone: "", message: "" });
    setErrors({});
    setFormError(undefined);
    setSent(false);
  }

  if (sent) {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-border bg-surface p-8 text-center md:p-14"
      >
        <CheckCircleIcon size={48} className="mx-auto mb-5 text-gold" />
        <p className="eyebrow mb-3">Enquiry sent</p>
        <h2 className="display mb-4 text-[32px] text-white md:text-[44px]">
          Thank you for your <span className="text-gold">enquiry</span>
        </h2>
        <p className="mx-auto mb-8 max-w-md text-base text-text-muted">
          We&apos;ve received your message and will get back to you as soon as we can.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn btn-primary">
            Back to site
          </Link>
          <button type="button" onClick={resetForm} className="btn btn-ghost">
            Send another enquiry
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 md:p-10"
    >
      {/* Honeypot field for basic spam filtering */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-3 text-sm font-medium text-text">What&apos;s this about?</legend>
        <div className="flex flex-wrap gap-2.5">
          {CONTACT_TOPICS.map((item, index) => (
            <label key={item.value} className="chip flex min-h-11 items-center rounded-full px-5 py-2 text-sm">
              <input
                type="radio"
                name="topic"
                value={item.value}
                checked={topic === item.value}
                onChange={() => {
                  setTopic(item.value);
                  clearError("topic");
                }}
                data-field={index === 0 ? "topic" : undefined}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
        {errors.topic && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {errors.topic}
          </p>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="e.g. Tama Wiremu"
          value={fields.name}
          error={errors.name}
          onChange={(value) => {
            setFields((current) => ({ ...current, name: value }));
            clearError("name");
          }}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={fields.email}
          error={errors.email}
          onChange={(value) => {
            setFields((current) => ({ ...current, email: value }));
            clearError("email");
          }}
        />
        <FormField
          label="Mobile / phone (optional)"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="021 123 4567"
          value={fields.phone}
          error={errors.phone}
          wide
          onChange={(value) => {
            setFields((current) => ({ ...current, phone: value }));
            clearError("phone");
          }}
        />
        <FormField
          label="Message"
          name="message"
          multiline
          placeholder="Tell us how we can help..."
          value={fields.message}
          error={errors.message}
          wide
          onChange={(value) => {
            setFields((current) => ({ ...current, message: value }));
            clearError("message");
          }}
        />
      </div>

      {formError && (
        <p role="alert" className="rounded-xl border border-danger/50 p-3.5 text-sm text-danger">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="text-sm text-text-subtle">We reply by email, or call if you leave a number.</p>
        <button type="submit" disabled={submitting} className="btn btn-primary min-h-12 px-8">
          {submitting ? "Sending…" : "Send Enquiry"}
        </button>
      </div>
    </form>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  error,
  wide = false,
  multiline = false,
  ...inputProps
}: {
  label: string;
  name: ContactField;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  wide?: boolean;
  multiline?: boolean;
  type?: string;
  inputMode?: "tel" | "email" | "text";
  autoComplete?: string;
  placeholder?: string;
}) {
  const errorId = `contact-${name}-error`;
  const id = `contact-${name}`;
  const shared = {
    id,
    name,
    value,
    className: "field",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    "data-field": name,
  };
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea rows={5} {...shared} {...inputProps} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} {...inputProps} onChange={(event) => onChange(event.target.value)} />
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
