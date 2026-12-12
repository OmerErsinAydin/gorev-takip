"use client";

import { useActionState } from "react";
import { createTeam, type ActionState } from "../../app/actions/users";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function CreateTeamForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(createTeam, {});

  return (
    // key: başarılı kayıttan sonra form alanı sıfırlansın.
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <label className="block text-sm font-medium">
        Takım adı
        <input name="team_name" required autoComplete="off" className={`${input} mt-1`} />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Oluşturuluyor…" : "Takım oluştur"}
      </button>
    </form>
  );
}
