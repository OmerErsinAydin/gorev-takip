"use client";

import { useActionState, useState } from "react";
import { deleteEvent, saveEventDetails } from "../../app/calendar/actions";
import type { CalendarActionState } from "../../lib/calendar/types";
import FormMessage from "../FormMessage";
import { buttonDanger, buttonPrimary, buttonSecondary } from "../styles";

// Koç: etkinliği sil (iki adımlı onay) ve maçı bitti/devam ediyor olarak işaretle.
export default function EventActions({
  eventId,
  date,
  isMatch,
  isFinished,
}: {
  eventId: string;
  date: string;
  isMatch: boolean;
  isFinished: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [deleteState, deleteAction, deleting] = useActionState<CalendarActionState, FormData>(deleteEvent, {});
  const [finishState, finishAction, finishing] = useActionState<CalendarActionState, FormData>(
    saveEventDetails,
    {},
  );

  return (
    <div className="space-y-2">
      {isMatch && (
        <form action={finishAction}>
          <input type="hidden" name="event_id" value={eventId} />
          <input type="hidden" name="is_match_finished" value={String(!isFinished)} />
          <button type="submit" disabled={finishing} className={`${isFinished ? buttonSecondary : buttonPrimary} w-full`}>
            {isFinished ? "Maçı yeniden aç" : "Maçı bitti olarak işaretle"}
          </button>
          <FormMessage state={finishState} />
        </form>
      )}

      {confirming ? (
        <form action={deleteAction} className="flex flex-wrap items-center justify-end gap-2">
          <input type="hidden" name="event_id" value={eventId} />
          <input type="hidden" name="date" value={date} />
          <span className="mr-auto text-sm text-slate-600">Etkinlik silinsin mi?</span>
          <button type="button" onClick={() => setConfirming(false)} className={buttonSecondary}>
            Vazgeç
          </button>
          <button type="submit" disabled={deleting} className={buttonDanger}>
            Evet, sil
          </button>
        </form>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className={`${buttonSecondary} w-full`}>
          Etkinliği sil
        </button>
      )}
      <FormMessage state={deleteState} />
    </div>
  );
}
