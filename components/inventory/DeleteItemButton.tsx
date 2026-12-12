"use client";

import { useActionState, useState } from "react";
import { deleteItem } from "../../app/inventory/actions";
import type { InventoryActionState } from "../../lib/inventory/types";
import FormMessage from "../FormMessage";
import { buttonDanger, buttonSecondary } from "../styles";

// İki adımlı silme onayı.
export default function DeleteItemButton({ itemId }: { itemId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(deleteItem, {});

  return confirming ? (
    <form action={action} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="item_id" value={itemId} />
      <span className="mr-auto text-sm text-slate-600">Malzeme ve tüm zimmet kayıtları silinsin mi?</span>
      <button type="button" onClick={() => setConfirming(false)} className={buttonSecondary}>
        Vazgeç
      </button>
      <button type="submit" disabled={pending} className={buttonDanger}>
        Evet, sil
      </button>
      <FormMessage state={state} />
    </form>
  ) : (
    <button type="button" onClick={() => setConfirming(true)} className={`${buttonSecondary} w-full`}>
      Malzemeyi sil
    </button>
  );
}
