"use client";

import { useState, useTransition } from "react";
import { saveClosures } from "@/app/admin/actions";
import type { AdminSlot } from "@/lib/admin/time";

const pill = "flex min-h-11 items-center rounded-full border px-4.5 text-sm transition-colors";

/**
 * The time pills for one barber's day. Taps only change the screen; "Save
 * changes" sends them to the database in one go, and /book stops (or
 * starts) offering those times straight away.
 */
export function CloseOffPanel({
  barberId,
  date,
  dayLabel,
  slots,
}: {
  barberId: string;
  date: string;
  dayLabel: string;
  slots: AdminSlot[];
}) {
  // Times tapped since the last save. Each one flips open <-> closed.
  const [toggled, setToggled] = useState<Set<string>>(() => new Set());
  const [wholeDay, setWholeDay] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [saving, startSaving] = useTransition();

  if (slots.length === 0) {
    return (
      <div>
        <p className="mb-1 font-semibold text-text">{dayLabel}</p>
        <p className="text-text-faint">Shop closed – nothing to close off.</p>
      </div>
    );
  }

  const editable = (slot: AdminSlot) => slot.state !== "booked" && !slot.past;
  const isClosed = (slot: AdminSlot) => {
    if (slot.state === "booked") return false;
    if (wholeDay) return true;
    return (slot.state === "closed") !== toggled.has(slot.start);
  };
  const allClosed = slots.filter((slot) => slot.state !== "booked").every((slot) => slot.state === "closed");
  const hasChanges = wholeDay ? !allClosed : toggled.size > 0;
  const allPast = slots.every((slot) => slot.past);

  function toggle(start: string) {
    setMessage(undefined);
    setToggled((current) => {
      const next = new Set(current);
      if (next.has(start)) next.delete(start);
      else next.add(start);
      return next;
    });
  }

  function save() {
    const changed = slots.filter((slot) => toggled.has(slot.start));
    startSaving(async () => {
      const result = await saveClosures({
        barberId,
        date,
        close: wholeDay ? [] : changed.filter((slot) => slot.state === "open").map((slot) => slot.start),
        open: wholeDay ? [] : changed.filter((slot) => slot.state === "closed").map((slot) => slot.start),
        wholeDay,
        reason,
      });
      if (result.ok) {
        setToggled(new Set());
        setWholeDay(false);
        setReason("");
        setMessage({ ok: true, text: "Saved. The booking page is up to date." });
      } else {
        setMessage({ ok: false, text: result.error });
      }
    });
  }

  return (
    <div>
      <p className="mb-3 font-semibold text-text">{dayLabel}</p>
      <ul aria-label={`Times on ${dayLabel}`} className="flex flex-wrap gap-2.5">
        {slots.map((slot) => {
          if (slot.state === "booked") {
            return (
              <li key={slot.start} className={`${pill} border-border bg-surface-gold text-gold`}>
                {slot.label} · Booked
                <span className="sr-only"> ({slot.fullLabel})</span>
              </li>
            );
          }
          const closed = isClosed(slot);
          return (
            <li key={slot.start}>
              <button
                type="button"
                aria-pressed={closed}
                disabled={!editable(slot) || wholeDay || saving}
                onClick={() => toggle(slot.start)}
                className={`${pill} ${
                  closed
                    ? "striped border-border-strong text-text-faint line-through"
                    : "border-border bg-surface text-text"
                } enabled:cursor-pointer enabled:hover:border-gold disabled:cursor-not-allowed ${
                  slot.past ? "opacity-40" : ""
                }`}
              >
                <span aria-hidden="true">{slot.label}</span>
                <span className="sr-only">
                  {slot.fullLabel}, {closed ? "closed" : "open"}
                  {slot.past ? ", already over" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {allPast ? (
        <p className="mt-4 text-sm text-text-faint">This day is over.</p>
      ) : (
        <>
          <label className="mt-3 inline-flex min-h-11 items-center gap-2.5 text-sm text-text-body">
            <input
              type="checkbox"
              checked={wholeDay}
              disabled={saving}
              onChange={(event) => {
                setWholeDay(event.target.checked);
                setMessage(undefined);
              }}
              className="size-4.5 accent-gold"
            />
            Close the whole day
          </label>

          <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-divider pt-5">
            <div className="flex min-w-55 flex-1 flex-col gap-1.5">
              <label htmlFor="close-reason" className="text-[13px] text-text-subtle">
                Reason (optional)
              </label>
              <input
                id="close-reason"
                type="text"
                maxLength={120}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="e.g. Lunch, appointment, holiday"
                className="min-h-11 rounded-xl border border-border bg-bg px-3.5 text-text placeholder:text-text-faint"
              />
            </div>
            <button type="button" onClick={save} disabled={!hasChanges || saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </>
      )}

      <p
        role="status"
        className={`mt-3 min-h-5 text-sm ${message?.ok === false ? "text-danger" : "text-success"}`}
      >
        {message?.text}
      </p>
    </div>
  );
}
