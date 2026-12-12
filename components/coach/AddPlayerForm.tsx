"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createPlayer, type ActionState } from "../../app/actions/users";
import AccountFields from "../AccountFields";
import FormMessage from "../FormMessage";
import { buttonPrimary } from "../styles";

export default function AddPlayerForm({ positionOptions }: { positionOptions: string[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(createPlayer, {});

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <AccountFields positionLabel="Mevki" positionOptions={positionOptions} />
      <p className="text-xs text-slate-500">
        Mevki listesinden seçebilir ya da yazabilirsiniz. Listeyi{" "}
        <Link href="/announcements" className="text-emerald-700 underline">
          Duyurular
        </Link>{" "}
        sayfasından yönetin.
      </p>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Ekleniyor…" : "Oyuncu ekle"}
      </button>
    </form>
  );
}
