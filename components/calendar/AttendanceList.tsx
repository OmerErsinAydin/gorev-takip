import Avatar from "../Avatar";
import { attendanceLabels, type Attendance } from "../../lib/calendar/types";
import type { Profile } from "../../lib/types";

// Salt okunur yoklama listesi (oyuncu görünümü).
export default function AttendanceList({
  players,
  attendance,
  currentUserId,
}: {
  players: Profile[];
  attendance: Attendance[];
  currentUserId: string;
}) {
  const byPlayer = new Map(attendance.map((row) => [row.player_id, row]));
  if (players.length === 0) return <p className="text-sm text-slate-500">Takımda oyuncu yok.</p>;

  return (
    <ul className="divide-y divide-slate-100">
      {players.map((player) => {
        const row = byPlayer.get(player.id);
        return (
          <li key={player.id} className="flex items-center justify-between gap-3 py-2">
            <Avatar firstName={player.first_name} lastName={player.last_name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className={`block truncate ${player.id === currentUserId ? "font-semibold" : ""}`}>
                {player.first_name} {player.last_name}
              </span>
              {row?.note && <span className="block truncate text-xs text-slate-500">{row.note}</span>}
            </span>
            <span className="shrink-0 text-sm text-slate-600">{row ? attendanceLabels[row.status] : "—"}</span>
          </li>
        );
      })}
    </ul>
  );
}
