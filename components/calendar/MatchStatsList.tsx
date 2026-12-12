import type { StatDefinition, StatValue } from "../../lib/calendar/types";
import type { Profile } from "../../lib/types";

// Salt okunur maç istatistikleri: oyuncu başına girilmiş değerler.
export default function MatchStatsList({
  players,
  definitions,
  values,
}: {
  players: Profile[];
  definitions: StatDefinition[];
  values: StatValue[];
}) {
  const lookup = new Map(values.map((v) => [`${v.definition_id}_${v.player_id}`, v.value]));
  const rows = players
    .map((player) => ({
      player,
      entries: definitions.filter((d) => lookup.has(`${d.id}_${player.id}`)),
    }))
    .filter((row) => row.entries.length > 0);

  if (rows.length === 0) return <p className="text-sm text-slate-500">Bu maç için istatistik girilmemiş.</p>;

  return (
    <ul className="divide-y divide-slate-100">
      {rows.map(({ player, entries }) => (
        <li key={player.id} className="py-2">
          <p className="truncate font-medium">
            {player.first_name} {player.last_name}
          </p>
          <p className="text-sm text-slate-600">
            {entries
              .map((d) => `${d.name}: ${lookup.get(`${d.id}_${player.id}`)}${d.unit ? ` ${d.unit}` : ""}`)
              .join(" · ")}
          </p>
        </li>
      ))}
    </ul>
  );
}
