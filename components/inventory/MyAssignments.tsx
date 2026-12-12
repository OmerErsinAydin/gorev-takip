import { type Assignment, type InventoryItem } from "../../lib/inventory/types";
import EmptyState from "../EmptyState";
import { BoxIcon } from "../Icons";
import { card } from "../styles";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

// Oyuncu: kendi üzerindeki aktif zimmetler (öne çıkan kart) ve geçmiş iadeler.
export default function MyAssignments({
  assignments,
  items,
}: {
  assignments: Assignment[];
  items: InventoryItem[];
}) {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const active = assignments.filter((a) => a.status === "active");
  const past = assignments.filter((a) => a.status === "returned");

  return (
    <section className={`mt-6 border-emerald-300 bg-emerald-50/60 p-4 ${card}`}>
      <h2 className="mb-3 text-lg font-semibold text-emerald-900">Üzerimdeki Zimmetler</h2>
      {active.length === 0 ? (
        <EmptyState icon={<BoxIcon />} title="Üzerinizde zimmetli ekipman yok." />
      ) : (
        <ul className="space-y-2">
          {active.map((assignment) => (
            <li key={assignment.id} className="flex items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <BoxIcon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-medium">
                  {itemById.get(assignment.item_id)?.name ?? "Malzeme"} × {assignment.quantity}
                </span>
                <span className="block text-xs text-slate-500">
                  {dateLabel(assignment.assigned_at)}
                  {assignment.notes && ` · ${assignment.notes}`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {past.length > 0 && (
        <details className="mt-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm text-slate-600">
            İade ettiklerim ({past.length})
          </summary>
          <ul className="space-y-1 text-sm text-slate-600">
            {past.map((assignment) => (
              <li key={assignment.id}>
                {itemById.get(assignment.item_id)?.name ?? "Malzeme"} × {assignment.quantity}
                {assignment.returned_at && ` — ${dateLabel(assignment.returned_at)}`}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
