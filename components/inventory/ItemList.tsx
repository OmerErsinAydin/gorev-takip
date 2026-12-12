import {
  conditionLabels,
  type InventoryItem,
  type InventorySummary,
} from "../../lib/inventory/types";
import EmptyState from "../EmptyState";
import { BoxIcon } from "../Icons";
import { conditionBadge } from "../styles";
import DeleteItemButton from "./DeleteItemButton";
import EditItemForm from "./EditItemForm";

// Malzeme listesi. Koç görünümünde düzenleme/silme (details ile, JS gerektirmeden açılır); oyuncu görünümü salt okunur.
export default function ItemList({
  items,
  summary,
  canManage,
}: {
  items: InventoryItem[];
  summary: InventorySummary;
  canManage: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BoxIcon />}
        title="Henüz malzeme yok."
        hint={canManage ? "Yukarıdaki formdan ilk malzemeyi ekleyin." : "Koçunuz malzeme eklediğinde burada görünür."}
      />
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const assigned = summary.assignedByItem.get(item.id) ?? 0;
        const available = item.total_quantity - assigned;
        const percent = item.total_quantity > 0 ? Math.round((assigned / item.total_quantity) * 100) : 0;
        return (
          <li key={item.id} className="rounded-lg border border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="break-words font-medium">{item.name}</p>
                {item.category && <p className="text-xs text-slate-500">{item.category}</p>}
              </div>
              <span className={conditionBadge[item.condition]}>{conditionLabels[item.condition]}</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Müsait <strong className="tabular-nums">{available}</strong> · Zimmette{" "}
              <strong className="tabular-nums">{assigned}</strong> · Toplam{" "}
              <strong className="tabular-nums">{item.total_quantity}</strong>
            </p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="h-full rounded-full bg-amber-500" style={{ width: `${percent}%` }} />
            </div>
            {item.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-500">{item.notes}</p>}

            {canManage && (
              <details className="mt-3 border-t border-slate-100 pt-2">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-emerald-700">
                  Düzenle / sil
                </summary>
                <div className="space-y-3 pt-2">
                  <EditItemForm item={item} />
                  <DeleteItemButton itemId={item.id} />
                </div>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
