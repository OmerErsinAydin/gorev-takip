"use client";

import { useActionState } from "react";
import { assignItem } from "../../app/inventory/actions";
import type { InventoryActionState, InventoryItem } from "../../lib/inventory/types";
import type { Profile } from "../../lib/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

// Yalnızca stokta müsait olan malzemeler listelenir (müsait adet parantez içinde).
export default function AssignForm({
  items,
  players,
}: {
  items: { item: InventoryItem; available: number }[];
  players: Profile[];
}) {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(assignItem, {});
  const label = "block text-sm font-medium";

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <label className={label}>
        Malzeme
        <select name="item_id" required defaultValue="" className={`${input} mt-1`}>
          <option value="" disabled>
            Malzeme seçin
          </option>
          {items.map(({ item, available }) => (
            <option key={item.id} value={item.id}>
              {item.name} (müsait {available})
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Oyuncu
        <select name="player_id" required defaultValue="" className={`${input} mt-1`}>
          <option value="" disabled>
            Oyuncu seçin
          </option>
          {players.map((player) => (
            <option key={player.id} value={player.id}>
              {player.first_name} {player.last_name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Adet
        <input name="quantity" type="number" inputMode="numeric" min={1} step={1} defaultValue={1} required className={`${input} mt-1`} />
      </label>
      <label className={label}>
        Not
        <input name="notes" className={`${input} mt-1`} />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Veriliyor…" : "Zimmet ver"}
      </button>
    </form>
  );
}
