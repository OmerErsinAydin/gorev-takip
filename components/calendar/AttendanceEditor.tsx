"use client";

import { useActionState } from "react";
import { saveAttendance } from "../../app/calendar/actions";
import {
  attendanceLabels,
  attendanceStatuses,
  type Attendance,
  type CalendarActionState,
} from "../../lib/calendar/types";
import type { Profile } from "../../lib/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function AttendanceEditor({
  eventId,
  players,
  attendance,
}: {
  eventId: string;
  players: Profile[];
  attendance: Attendance[];
}) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(saveAttendance, {});
  const byPlayer = new Map(attendance.map((row) => [row.player_id, row]));

  if (players.length === 0) return <p className="text-sm text-slate-500">Takımda oyuncu yok.</p>;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="event_id" value={eventId} />
      <ul className="space-y-3">
        {players.map((player) => {
          const row = byPlayer.get(player.id);
          return (
            <li key={player.id} className="rounded-lg border border-slate-200 p-2">
              <p className="mb-1 truncate text-sm font-medium">
                {player.first_name} {player.last_name}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <select
                  name={`status_${player.id}`}
                  aria-label={`${player.first_name} ${player.last_name} katılım durumu`}
                  defaultValue={row?.status ?? ""}
                  className={input}
                >
                  <option value="">— Girilmedi</option>
                  {attendanceStatuses.map((status) => (
                    <option key={status} value={status}>
                      {attendanceLabels[status]}
                    </option>
                  ))}
                </select>
                <input
                  name={`note_${player.id}`}
                  aria-label={`${player.first_name} ${player.last_name} notu`}
                  placeholder="Not"
                  defaultValue={row?.note ?? ""}
                  className={input}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Kaydediliyor…" : "Yoklamayı kaydet"}
      </button>
    </form>
  );
}
