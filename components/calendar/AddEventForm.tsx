"use client";

import { useActionState } from "react";
import { createEvent } from "../../app/calendar/actions";
import { eventTypeLabels, eventTypes, type CalendarActionState } from "../../lib/calendar/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function AddEventForm({ defaultDate }: { defaultDate: string }) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(createEvent, {});
  const label = "block text-sm font-medium";

  return (
    <form action={action} className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          Tür
          <select name="event_type" defaultValue="training" className={`${input} mt-1`}>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {eventTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Tarih
          <input name="event_date" type="date" required defaultValue={defaultDate} className={`${input} mt-1`} />
        </label>
      </div>
      <label className={label}>
        Başlık
        <input name="title" required className={`${input} mt-1`} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          Saat
          <input name="start_time" type="time" className={`${input} mt-1`} />
        </label>
        <label className={label}>
          Yer
          <input name="location" className={`${input} mt-1`} />
        </label>
      </div>
      <label className={label}>
        Not
        <textarea name="notes" rows={2} className={`${input} mt-1`} />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Ekleniyor…" : "Etkinlik ekle"}
      </button>
    </form>
  );
}
