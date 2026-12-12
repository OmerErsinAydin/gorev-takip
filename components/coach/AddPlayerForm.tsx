"use client";

import { useActionState } from "react";
import { createPlayer, type ActionState } from "../../app/actions/users";
import AccountFields from "../AccountFields";
import FormMessage from "../FormMessage";
import { buttonPrimary } from "../styles";

export default function AddPlayerForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(createPlayer, {});

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <AccountFields positionLabel="Mevki" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Ekleniyor…" : "Oyuncu ekle"}
      </button>
    </form>
  );
}
