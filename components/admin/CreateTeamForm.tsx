"use client";

import { useActionState } from "react";
import { createTeamWithCoach, type ActionState } from "../../app/actions/users";
import AccountFields from "../AccountFields";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function CreateTeamForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(createTeamWithCoach, {});

  return (
    // key: başarılı kayıttan sonra form alanları sıfırlansın.
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <label className="block text-sm font-medium">
        Takım adı
        <input name="team_name" required autoComplete="off" className={`${input} mt-1`} />
      </label>
      <p className="text-sm font-medium text-slate-600">Koç bilgileri</p>
      <AccountFields positionLabel="Mevki / unvan" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Oluşturuluyor…" : "Takım ve koç oluştur"}
      </button>
    </form>
  );
}
