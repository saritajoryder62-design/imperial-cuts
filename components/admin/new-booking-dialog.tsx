"use client";

import { formatInTimeZone } from "date-fns-tz";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { createAdminBooking } from "@/app/admin/actions";
import type { AdminBookingField, AdminBookingState } from "@/lib/admin/schema";
import { servicePriceLabel, type Barber, type Service } from "@/lib/data";
import { site } from "@/lib/site";

/** Now, rounded up to the next 5 minutes, as a shop date and "HH:mm". */
function nowInShop(): { date: string; time: string } {
  const step = 5 * 60_000;
  const rounded = new Date(Math.ceil(Date.now() / step) * step);
  return {
    date: formatInTimeZone(rounded, site.timeZone, "yyyy-MM-dd"),
    time: formatInTimeZone(rounded, site.timeZone, "HH:mm"),
  };
}

/** "+ New booking": a form in a modal for walk-ins and phone bookings. */
export function NewBookingDialog({
  services,
  barbers,
  today,
  defaultTime,
}: {
  services: Service[];
  barbers: Barber[];
  today: string;
  defaultTime: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<AdminBookingState>({});
  const [pending, startTransition] = useTransition();
  const [when, setWhen] = useState({ date: today, time: defaultTime });
  const [saved, setSaved] = useState(false);

  function open() {
    setWhen(nowInShop());
    setState({});
    setSaved(false);
    dialogRef.current?.showModal();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await createAdminBooking(formData);
      setState(result);
      if (result.ok) {
        // The dashboard behind has already refreshed with the new booking.
        dialogRef.current?.close();
        form.reset();
        setSaved(true);
      } else if (result.fieldErrors) {
        const first = Object.keys(result.fieldErrors)[0];
        form.querySelector<HTMLElement>(`#nb-${first}`)?.focus();
      }
    });
  }

  const errors = state.fieldErrors ?? {};
  const describedBy = (field: AdminBookingField) => (errors[field] ? `nb-${field}-error` : undefined);

  if (services.length === 0 || barbers.length === 0) return null;

  return (
    <>
      <button type="button" onClick={open} className="btn btn-primary px-5.5 tracking-[0.08em]">
        + New booking
      </button>
      {saved && (
        <p role="status" className="sr-only">
          Booking added.
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="new-booking-title"
        className="admin-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(560px,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text-body"
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow mb-1">Walk-in or phone</p>
              <h2 id="new-booking-title" className="display text-[28px] text-text">
                New <span className="text-gold">booking</span>
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-xl text-text hover:border-gold"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          {state.error && (
            <p role="alert" className="rounded-xl border border-danger/50 p-3.5 text-sm text-danger">
              {state.error}
            </p>
          )}

          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-medium">Booked by</legend>
            <div className="flex gap-2.5">
              <label className="chip flex min-h-11 items-center rounded-full px-5">
                <input type="radio" name="source" value="walk_in" defaultChecked />
                Walk-in
              </label>
              <label className="chip flex min-h-11 items-center rounded-full px-5">
                <input type="radio" name="source" value="phone" />
                Phone
              </label>
            </div>
          </fieldset>

          <Field label="Service" field="serviceId" error={errors.serviceId}>
            <select
              id="nb-serviceId"
              name="serviceId"
              className="field"
              defaultValue={services[0].id}
              aria-describedby={describedBy("serviceId")}
            >
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} · {service.durationMin} min · {servicePriceLabel(service)}
                </option>
              ))}
            </select>
          </Field>

          {barbers.length > 1 ? (
            <Field label="Barber" field="barberId" error={errors.barberId}>
              <select id="nb-barberId" name="barberId" className="field" aria-describedby={describedBy("barberId")}>
                {barbers.map((barber) => (
                  <option key={barber.id} value={barber.id}>
                    {barber.name}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <input type="hidden" name="barberId" value={barbers[0].id} />
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date" field="date" error={errors.date}>
              <input
                id="nb-date"
                type="date"
                name="date"
                required
                value={when.date}
                onChange={(event) => setWhen({ ...when, date: event.target.value })}
                className="field"
                aria-describedby={describedBy("date")}
              />
            </Field>
            <Field label="Start time" field="time" error={errors.time}>
              <input
                id="nb-time"
                type="time"
                name="time"
                step={300}
                required
                value={when.time}
                onChange={(event) => setWhen({ ...when, time: event.target.value })}
                className="field"
                aria-describedby={describedBy("time")}
              />
            </Field>
          </div>

          <Field label="Client name" field="name" error={errors.name}>
            <input
              id="nb-name"
              name="name"
              required
              autoComplete="off"
              placeholder="e.g. Tama W."
              className="field"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy("name")}
            />
          </Field>

          <Field label="Mobile (optional)" field="phone" error={errors.phone}>
            <input
              id="nb-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="021 123 4567"
              className="field"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={describedBy("phone")}
            />
          </Field>

          <Field label="Notes (optional)" field="notes" error={errors.notes}>
            <textarea id="nb-notes" name="notes" rows={2} className="field" aria-describedby={describedBy("notes")} />
          </Field>

          <div className="flex flex-wrap justify-end gap-3 pt-1">
            <button type="button" onClick={() => dialogRef.current?.close()} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="btn btn-primary">
              {pending ? "Adding…" : "Add booking"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

function Field({
  label,
  field,
  error,
  children,
}: {
  label: string;
  field: AdminBookingField;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`nb-${field}`} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`nb-${field}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
