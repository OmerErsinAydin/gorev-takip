import {
  assignmentStatusLabels,
  type Assignment,
  type InventoryItem,
} from "../../lib/inventory/types";
import type { Profile } from "../../lib/types";
import Avatar from "../Avatar";
import EmptyState from "../EmptyState";
import { UserIcon } from "../Icons";
import { assignmentStatusBadge } from "../styles";
import { NotesForm, ReturnButton } from "./AssignmentActions";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

// Zimmet kayıtları (aktifler önce). Koç görünümünde iade ve not güncelleme; oyuncu görünümü kullanılmaz.
export default function AssignmentList({
  assignments,
  items,
  players,
}: {
  assignments: Assignment[];
  items: InventoryItem[];
  players: Profile[];
}) {
  if (assignments.length === 0) {
    return (
      <EmptyState
        icon={<UserIcon />}
        title="Henüz zimmet kaydı yok."
        hint="Stoktaki bir malzemeyi yukarıdaki formdan bir oyuncuya zimmetleyin."
      />
    );
  }

  const itemById = new Map(items.map((item) => [item.id, item]));
  const playerById = new Map(players.map((player) => [player.id, player]));
  const sorted = [...assignments].sort(
    (a, b) => Number(b.status === "active") - Number(a.status === "active"),
  );

  return (
    <ul className="space-y-3">
      {sorted.map((assignment) => {
        const item = itemById.get(assignment.item_id);
        const player = playerById.get(assignment.player_id);
        return (
          <li key={assignment.id} className="rounded-lg border border-slate-200 p-3">
            <div className="flex items-start gap-3">
              <Avatar firstName={player?.first_name ?? "?"} lastName={player?.last_name ?? ""} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {player ? `${player.first_name} ${player.last_name}` : "Bilinmeyen oyuncu"}
                </p>
                <p className="break-words text-sm text-slate-600">
                  {item?.name ?? "Silinmiş malzeme"} × {assignment.quantity}
                </p>
                <p className="text-xs text-slate-500">
                  {dateLabel(assignment.assigned_at)}
                  {assignment.returned_at && ` → ${dateLabel(assignment.returned_at)}`}
                </p>
              </div>
              <span className={assignmentStatusBadge[assignment.status]}>
                {assignmentStatusLabels[assignment.status]}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              <NotesForm assignmentId={assignment.id} notes={assignment.notes} />
              {assignment.status === "active" && <ReturnButton assignmentId={assignment.id} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
