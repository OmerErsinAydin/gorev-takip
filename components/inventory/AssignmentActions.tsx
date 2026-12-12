"use client";

import { useActionState } from "react";
import { returnAssignment, updateAssignmentNotes } from "../../app/inventory/actions";
import type { InventoryActionState } from "../../lib/inventory/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, buttonSecondary, input } from "../styles";

// Koç: aktif zimmette tek tıkla iade al ve not güncelle.
export function ReturnButton({ assignmentId }: { assignmentId: string }) {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(returnAssignment, {});
  return (
    <form action={action}>
      <input type="hidden" name="assignment_id" value={assignmentId} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "İşleniyor…" : "İade al"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function NotesForm({ assignmentId, notes }: { assignmentId: string; notes: string | null }) {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(updateAssignmentNotes, {});
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="assignment_id" value={assignmentId} />
      <input name="notes" defaultValue={notes ?? ""} placeholder="Not" aria-label="Zimmet notu" className={input} />
      <button type="submit" disabled={pending} className={`${buttonSecondary} shrink-0`}>
        {pending ? "…" : "Kaydet"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
