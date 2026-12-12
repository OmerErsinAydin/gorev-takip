"use client";

import { useActionState } from "react";
import { saveEventDetails } from "../../app/calendar/actions";
import type { CalendarActionState } from "../../lib/calendar/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

// Antrenman planı veya maç kadrosu gibi tek metin alanını düzenler (yalnızca koç görür).
export default function TextBlockEditor({
  eventId,
  field,
  label,
  value,
}: {
  eventId: string;
  field: "training_plan" | "match_squad";
  label: string;
  value: string | null;
}) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(saveEventDetails, {});

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="event_id" value={eventId} />
      <label className="block text-sm font-medium">
        {label}
        <textarea name={field} rows={5} defaultValue={value ?? ""} className={`${input} mt-1`} />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </button>
    </form>
  );
}
