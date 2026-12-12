"use client";

import { useActionState } from "react";
import { createItem } from "../../app/inventory/actions";
import type { InventoryActionState } from "../../lib/inventory/types";
import FormMessage from "../FormMessage";
import { buttonPrimary } from "../styles";
import ItemFields from "./ItemFields";

export default function AddItemForm() {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(createItem, {});

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <ItemFields />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Ekleniyor…" : "Malzeme ekle"}
      </button>
    </form>
  );
}
