"use client";

import { useActionState } from "react";
import { updateItem } from "../../app/inventory/actions";
import type { InventoryActionState, InventoryItem } from "../../lib/inventory/types";
import FormMessage from "../FormMessage";
import { buttonPrimary } from "../styles";
import ItemFields from "./ItemFields";

export default function EditItemForm({ item }: { item: InventoryItem }) {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(updateItem, {});

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="item_id" value={item.id} />
      <ItemFields item={item} />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Kaydediliyor…" : "Güncelle"}
      </button>
    </form>
  );
}
