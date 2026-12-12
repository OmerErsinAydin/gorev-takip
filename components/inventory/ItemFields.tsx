import { conditionLabels, itemConditions, type InventoryItem } from "../../lib/inventory/types";
import { input } from "../styles";

// Malzeme ekleme ve düzenleme formlarının ortak alanları.
export default function ItemFields({ item }: { item?: InventoryItem }) {
  const label = "block text-sm font-medium";
  return (
    <>
      <label className={label}>
        Malzeme adı
        <input name="name" required defaultValue={item?.name} className={`${input} mt-1`} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          Kategori
          <input name="category" defaultValue={item?.category ?? ""} className={`${input} mt-1`} />
        </label>
        <label className={label}>
          Toplam adet
          <input
            name="total_quantity"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            defaultValue={item?.total_quantity ?? 1}
            className={`${input} mt-1`}
          />
        </label>
      </div>
      <label className={label}>
        Durum
        <select name="condition" defaultValue={item?.condition ?? "good"} className={`${input} mt-1`}>
          {itemConditions.map((condition) => (
            <option key={condition} value={condition}>
              {conditionLabels[condition]}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Not
        <textarea name="notes" rows={2} defaultValue={item?.notes ?? ""} className={`${input} mt-1`} />
      </label>
    </>
  );
}
