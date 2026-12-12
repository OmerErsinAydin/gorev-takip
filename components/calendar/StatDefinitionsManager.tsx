"use client";

import { useActionState } from "react";
import { createStatDefinition, deleteStatDefinition } from "../../app/calendar/actions";
import type { CalendarActionState, StatDefinition } from "../../lib/calendar/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, buttonSecondary, input } from "../styles";

function DeleteButton({ definition }: { definition: StatDefinition }) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(deleteStatDefinition, {});
  return (
    <form action={action}>
      <input type="hidden" name="definition_id" value={definition.id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`${definition.name} parametresini sil`}
        title="Bu parametreye girilmiş tüm değerler de silinir"
        className={buttonSecondary}
      >
        Sil
      </button>
      <FormMessage state={state} />
    </form>
  );
}

// Koç: takımın maç istatistik parametrelerini tanımlar (kart, tackle, tutulan top vb.).
export default function StatDefinitionsManager({ definitions }: { definitions: StatDefinition[] }) {
  const [state, action, pending] = useActionState<CalendarActionState, FormData>(createStatDefinition, {});

  return (
    <div className="space-y-3">
      {definitions.length > 0 && (
        <ul className="divide-y divide-slate-100">
          {definitions.map((definition) => (
            <li key={definition.id} className="flex items-center justify-between gap-2 py-1">
              <span className="min-w-0 truncate">
                {definition.name}
                {definition.unit && <span className="text-sm text-slate-500"> ({definition.unit})</span>}
              </span>
              <DeleteButton definition={definition} />
            </li>
          ))}
        </ul>
      )}
      <form key={state.success ?? "form"} action={action} className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <input name="name" required placeholder="Parametre (ör. Tackle)" aria-label="Parametre adı" className={input} />
          <input name="unit" placeholder="Birim (isteğe bağlı)" aria-label="Birim" className={input} />
        </div>
        <FormMessage state={state} />
        <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
          {pending ? "Ekleniyor…" : "Parametre ekle"}
        </button>
      </form>
    </div>
  );
}
