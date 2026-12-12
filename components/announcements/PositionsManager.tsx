"use client";

import { useActionState } from "react";
import { addPosition, deletePosition } from "../../app/announcements/actions";
import type { AnnouncementActionState, TeamPosition } from "../../lib/announcements/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, buttonSecondary, input } from "../styles";

function DeleteButton({ position }: { position: TeamPosition }) {
  const [state, action, pending] = useActionState<AnnouncementActionState, FormData>(deletePosition, {});
  return (
    <form action={action}>
      <input type="hidden" name="position_id" value={position.id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`${position.name} mevkisini sil`}
        className={buttonSecondary}
      >
        Sil
      </button>
      <FormMessage state={state} />
    </form>
  );
}

// Koç: takımın mevki listesini yönetir. Oyuncu eklerken bu mevkiler önerilir.
export default function PositionsManager({ positions }: { positions: TeamPosition[] }) {
  const [state, action, pending] = useActionState<AnnouncementActionState, FormData>(addPosition, {});

  return (
    <div className="space-y-3">
      {positions.length === 0 ? (
        <p className="text-sm text-slate-500">Henüz mevki tanımlanmamış.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {positions.map((position) => (
            <li key={position.id} className="flex items-center justify-between gap-2 py-1">
              <span className="min-w-0 truncate">{position.name}</span>
              <DeleteButton position={position} />
            </li>
          ))}
        </ul>
      )}
      <form key={state.success ?? "form"} action={action} className="flex gap-2">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Yeni mevki (ör. Forvet)"
          aria-label="Mevki adı"
          className={input}
        />
        <button type="submit" disabled={pending} className={`${buttonPrimary} shrink-0`}>
          {pending ? "…" : "Ekle"}
        </button>
      </form>
      <FormMessage state={state} />
    </div>
  );
}
