"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { createBooking, fetchAvailability } from "@/app/(pages)/book/actions";
import { CancellationPolicy } from "@/components/cancellation-policy";
import { CardIcon } from "@/components/icons";
import {
  bookingSchema,
  firstErrors,
  type BookingField,
  type BookingFormState,
  type FieldErrors,
} from "@/lib/booking/schema";
import { availabilityKey, formatSlotShort, type Availability, type BookingDay } from "@/lib/booking/time";
import { initials, servicePriceLabel, type Barber, type Service } from "@/lib/data";

type Props = {
  services: Service[];
  barbers: Barber[];
  days: BookingDay[];
  initialServiceId: string;
  initialBarberId: string;
  /** Times for the first barber + service, loaded with the page. */
  initialAvailability: { key: string; data: Availability };
  policyText: string;
};

const FIELD_ORDER: BookingField[] = ["serviceId", "barberId", "startsAt", "name", "phone", "email", "notes"];

const hasOpenSlot = (availability: Availability | undefined, date: string) =>
  availability?.[date]?.some((slot) => !slot.taken) ?? false;

export function BookingForm({
  services,
  barbers,
  days,
  initialServiceId,
  initialBarberId,
  initialAvailability,
  policyText,
}: Props) {
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [barberId, setBarberId] = useState(initialBarberId);
  const [cache, setCache] = useState<Record<string, Availability>>({
    [initialAvailability.key]: initialAvailability.data,
  });
  const [date, setDate] = useState(
    () => days.find((day) => hasOpenSlot(initialAvailability.data, day.date))?.date ?? days[0]?.date ?? "",
  );
  const [startsAt, setStartsAt] = useState("");
  const [details, setDetails] = useState({ name: "", phone: "", email: "", notes: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [timesError, setTimesError] = useState(false);
  const [loadingTimes, startLoadingTimes] = useTransition();
  const [submitting, startSubmitting] = useTransition();
  const latestKey = useRef(initialAvailability.key);

  const service = services.find((item) => item.id === serviceId) ?? services[0];
  const barber = barbers.find((item) => item.id === barberId) ?? barbers[0];
  const availability = cache[availabilityKey(barber.id, service.id)];
  const slots = availability?.[date] ?? [];
  // A time stays picked only while it is still free.
  const pickedSlot = slots.find((slot) => slot.start === startsAt && !slot.taken);

  const showBarberStep = barbers.length > 1;
  const step = (n: number) => String(showBarberStep ? n : n > 2 ? n - 1 : n).padStart(2, "0");

  /** Loads times for a barber + service the first time they are picked. */
  function choose(nextBarberId: string, nextServiceId: string) {
    setBarberId(nextBarberId);
    setServiceId(nextServiceId);
    setTimesError(false);
    const key = availabilityKey(nextBarberId, nextServiceId);
    latestKey.current = key;
    if (cache[key]) {
      moveOffClosedDay(cache[key]);
      return;
    }
    startLoadingTimes(async () => {
      let data: Availability | null = null;
      try {
        data = await fetchAvailability(nextBarberId, nextServiceId);
      } catch {
        // Network trouble: handled below like any other failed load.
      }
      // A slower answer for an earlier choice must not move the current one.
      if (latestKey.current !== key) {
        if (data) setCache((current) => ({ ...current, [key]: data }));
        return;
      }
      if (!data) {
        setTimesError(true);
        return;
      }
      setCache((current) => ({ ...current, [key]: data }));
      moveOffClosedDay(data);
    });
  }

  /** If the chosen day has nothing free for the new choice, jump to the next day that does. */
  function moveOffClosedDay(data: Availability) {
    if (hasOpenSlot(data, date)) return;
    const next = days.find((day) => hasOpenSlot(data, day.date));
    if (next) {
      setDate(next.date);
      setStartsAt("");
    }
  }

  function clearError(field: BookingField) {
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const result = bookingSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      showErrors(form, firstErrors(result.error));
      return;
    }

    setErrors({});
    setFormError(undefined);
    startSubmitting(async () => {
      // On success the server redirects to the confirmation page.
      const state: BookingFormState = await createBooking(formData);
      const fresh = state.availability;
      if (fresh) {
        setCache((current) => ({ ...current, [fresh.key]: fresh.data }));
        setStartsAt("");
      }
      setFormError(state.formError);
      if (state.fieldErrors) showErrors(form, state.fieldErrors);
    });
  }

  function showErrors(form: HTMLFormElement, found: FieldErrors) {
    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid items-start gap-12 md:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-12">
        {/* 01 Service */}
        <Step number={step(1)} title="Choose a service">
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((item, index) => (
              <label key={item.id} className="choice flex justify-between gap-3 rounded-2xl p-5">
                <input
                  type="radio"
                  name="serviceId"
                  value={item.id}
                  checked={serviceId === item.id}
                  onChange={() => choose(barberId, item.id)}
                  data-field={index === 0 ? "serviceId" : undefined}
                />
                <span>
                  <strong className="block text-text">{item.name}</strong>
                  <span className="text-sm text-text-subtle">{item.description}</span>
                </span>
                <span className="font-display text-xl whitespace-nowrap text-gold">{servicePriceLabel(item)}</span>
              </label>
            ))}
          </div>
        </Step>

        {/* 02 Barber – only when there is a choice */}
        {showBarberStep ? (
          <Step number={step(2)} title="Your barber">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {barbers.map((item, index) => (
                <label key={item.id} className="choice flex flex-col items-center gap-2.5 rounded-2xl p-5 text-center">
                  <input
                    type="radio"
                    name="barberId"
                    value={item.id}
                    checked={barberId === item.id}
                    onChange={() => choose(item.id, serviceId)}
                    data-field={index === 0 ? "barberId" : undefined}
                  />
                  <Avatar name={item.name} />
                  <strong className="text-text">{item.name}</strong>
                </label>
              ))}
            </div>
          </Step>
        ) : (
          <input type="hidden" name="barberId" value={barber.id} />
        )}

        {/* 03 Day and time */}
        <Step number={step(3)} title="Pick a day & time" error={errors.startsAt} errorId="startsAt-error">
          <div className="-mx-1 mb-5 flex gap-2.5 overflow-x-auto p-1 [scrollbar-color:var(--color-border-strong)_transparent] [scrollbar-width:thin] md:mx-0 md:flex-wrap md:overflow-visible">
            {days.map((day) => {
              // While new times load, keep days usable rather than flashing them shut.
              const closed = availability ? !hasOpenSlot(availability, day.date) : false;
              return (
                <label key={day.date} className="chip min-w-[72px] shrink-0 rounded-2xl px-[18px] py-3 text-center">
                  <input
                    type="radio"
                    name="day"
                    value={day.date}
                    checked={date === day.date}
                    disabled={closed}
                    onChange={() => {
                      setDate(day.date);
                      setStartsAt("");
                    }}
                  />
                  <span aria-hidden="true" className="block text-xs tracking-[0.1em] uppercase">
                    {day.weekday}
                  </span>
                  <strong aria-hidden="true" className="text-xl">
                    {day.dayOfMonth}
                  </strong>
                  <span className="sr-only">
                    {day.fullLabel}
                    {closed ? ", nothing free" : ""}
                  </span>
                </label>
              );
            })}
          </div>

          <div aria-busy={loadingTimes} aria-describedby={errors.startsAt ? "startsAt-error" : undefined}>
            {loadingTimes && !availability ? (
              <p className="text-text-muted" role="status">
                Loading times…
              </p>
            ) : timesError && !availability ? (
              <p role="alert" className="text-danger">
                Couldn&apos;t load times just now.{" "}
                <button type="button" className="link-gold underline" onClick={() => choose(barberId, serviceId)}>
                  Try again
                </button>
              </p>
            ) : slots.some((slot) => !slot.taken) ? (
              <div className="flex flex-wrap gap-2.5">
                {slots.map((slot, index) => (
                  <label
                    key={slot.start}
                    className={`chip flex min-h-11 items-center rounded-full px-5 py-2.5 ${slot.taken ? "chip-taken" : ""}`}
                  >
                    <input
                      type="radio"
                      name="startsAt"
                      value={slot.start}
                      checked={pickedSlot?.start === slot.start}
                      disabled={slot.taken}
                      onChange={() => {
                        setStartsAt(slot.start);
                        clearError("startsAt");
                      }}
                      data-field={index === slots.findIndex((s) => !s.taken) ? "startsAt" : undefined}
                    />
                    <span aria-hidden="true">{slot.label}</span>
                    <span className="sr-only">
                      {slot.fullLabel}
                      {slot.taken ? ", already booked" : ""}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-text-muted">Nothing free on this day. Please pick another day.</p>
            )}
          </div>
          <p className="mt-3 text-[13px] text-text-faint">Crossed-out times are already booked.</p>
        </Step>

        {/* 04 Details */}
        <Step number={step(4)} title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Full name"
              name="name"
              autoComplete="name"
              placeholder="e.g. Tama Wiremu"
              value={details.name}
              error={errors.name}
              onChange={(value) => {
                setDetails({ ...details, name: value });
                clearError("name");
              }}
            />
            <TextField
              label="Mobile"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="021 123 4567"
              value={details.phone}
              error={errors.phone}
              onChange={(value) => {
                setDetails({ ...details, phone: value });
                clearError("phone");
              }}
            />
            <TextField
              label="Email (optional)"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={details.email}
              error={errors.email}
              wide
              onChange={(value) => {
                setDetails({ ...details, email: value });
                clearError("email");
              }}
            />
            <TextField
              label="Notes for your barber (optional)"
              name="notes"
              multiline
              placeholder="Style ideas, fade length, anything we should know"
              value={details.notes}
              error={errors.notes}
              wide
              onChange={(value) => {
                setDetails({ ...details, notes: value });
                clearError("notes");
              }}
            />
          </div>
        </Step>
      </div>

      {/* Summary */}
      <aside className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 md:sticky md:top-6 md:p-8">
        <h2 className="display text-2xl text-text">Your booking</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[15px]">
          <dt className="text-text-subtle">Service</dt>
          <dd className="text-right text-text">{service.name}</dd>
          <dt className="text-text-subtle">Barber</dt>
          <dd className="text-right text-text">{barber.name}</dd>
          <dt className="text-text-subtle">When</dt>
          <dd className="text-right text-text" aria-live="polite">
            {pickedSlot ? formatSlotShort(pickedSlot.start) : <span className="text-text-faint">Pick a time</span>}
          </dd>
        </dl>
        <div className="flex items-baseline justify-between border-t border-border pt-4">
          <span className="text-text-subtle">Price</span>
          <span className="font-display text-[28px] text-gold">{servicePriceLabel(service)}</span>
        </div>
        <p className="flex items-center gap-2.5 rounded-xl bg-surface-gold p-3.5 text-sm">
          <CardIcon size={20} className="shrink-0 text-gold" />
          Pay in shop – cash or EFTPOS
        </p>

        {formError && (
          <p role="alert" className="rounded-xl border border-danger/50 p-3.5 text-sm text-danger">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={!pickedSlot || submitting}
          aria-describedby={!pickedSlot ? "confirm-hint" : undefined}
          className="btn btn-primary min-h-12 w-full py-4 text-[15px]"
        >
          {submitting ? "Booking…" : "Confirm Booking"}
        </button>
        {!pickedSlot && (
          <p id="confirm-hint" className="-mt-2 text-center text-[13px] text-text-faint">
            Pick a day and time to continue.
          </p>
        )}

        <CancellationPolicy text={policyText} className="text-sm text-text-subtle [&_summary]:text-text-body" />
      </aside>
    </form>
  );
}

function Step({
  number,
  title,
  error,
  errorId,
  children,
}: {
  number: string;
  title: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="display mb-4 text-[22px] text-text">
        <span className="text-gold">{number}</span> {title}
      </legend>
      {error && (
        <p id={errorId} role="alert" className="mb-3 text-sm text-danger">
          {error}
        </p>
      )}
      {children}
    </fieldset>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-16 items-center justify-center rounded-full border-2 border-gold bg-surface-2 font-display text-[22px] text-gold"
    >
      {initials(name)}
    </span>
  );
}

function TextField({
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
  name: BookingField;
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
  const errorId = `${name}-error`;
  const shared = {
    name,
    value,
    className: "field",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    "data-field": name,
  };
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea id={name} rows={3} {...shared} {...inputProps} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input id={name} {...shared} {...inputProps} onChange={(event) => onChange(event.target.value)} />
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
