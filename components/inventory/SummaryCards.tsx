import type { InventorySummary } from "../../lib/inventory/types";
import { BoxIcon, CheckIcon, InboxIcon, UserIcon } from "../Icons";
import { card } from "../styles";

function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className={`p-3 ${card}`}>
      <span className={`flex size-9 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

// 4 özet kartı ve zimmet/stok doluluk çubuğu.
export default function SummaryCards({ summary }: { summary: InventorySummary }) {
  return (
    <section aria-label="Envanter özeti" className="mt-6">
      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<BoxIcon className="size-5" />} label="Toplam malzeme çeşidi" value={summary.itemKinds} tone="bg-emerald-100 text-emerald-700" />
        <Stat icon={<InboxIcon className="size-5" />} label="Toplam stok adedi" value={summary.totalStock} tone="bg-sky-100 text-sky-700" />
        <Stat icon={<UserIcon className="size-5" />} label="Aktif zimmette" value={summary.assigned} tone="bg-amber-100 text-amber-700" />
        <Stat icon={<CheckIcon className="size-5" />} label="Depoda müsait" value={summary.available} tone="bg-teal-100 text-teal-700" />
      </div>
      <div className={`mt-3 p-3 ${card}`}>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Zimmet doluluğu</span>
          <span className="tabular-nums text-slate-600">
            {summary.assigned} / {summary.totalStock} (%{summary.assignedPercent})
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.assignedPercent}
          aria-label="Zimmet doluluk oranı"
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div className="h-full rounded-full bg-amber-500" style={{ width: `${summary.assignedPercent}%` }} />
        </div>
      </div>
    </section>
  );
}
