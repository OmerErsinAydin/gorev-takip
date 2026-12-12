"use client";

import { useActionState } from "react";
import { saveMatchStats } from "../../app/calendar/actions";
import type { CalendarActionState, StatDefinition, StatValue } from "../../lib/calendar/types";
import type { Profile } from "../../lib/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function MatchStatsEditor({
  eventId,
  players,
  definitions,
  values,
}: {
  eventId: string;
  players: Profile[];
  definitions: StatDefinition[];
  values: StatValue[];
}) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(saveMatchStats, {});
  const lookup = new Map(values.map((v) => [`${v.definition_id}_${v.player_id}`, v.value]));

  if (definitions.length === 0) {
    return <p className="text-sm text-slate-500">Önce aşağıdan bir istatistik parametresi tanımlayın.</p>;
  }
  if (players.length === 0) return <p className="text-sm text-slate-500">Takımda oyuncu yok.</p>;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="event_id" value={eventId} />
      <ul className="space-y-3">
        {players.map((player) => (
          <li key={player.id} className="rounded-lg border border-slate-200 p-2">
            <p className="mb-1 truncate text-sm font-medium">
              {player.first_name} {player.last_name}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {definitions.map((definition) => (
                <label key={definition.id} className="block text-xs text-slate-600">
                  {definition.name}
                  {definition.unit && ` (${definition.unit})`}
                  <input
                    name={`v_${definition.id}_${player.id}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    defaultValue={lookup.get(`${definition.id}_${player.id}`) ?? ""}
                    className={`${input} mt-1`}
                  />
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Kaydediliyor…" : "İstatistikleri kaydet"}
      </button>
    </form>
  );
}
