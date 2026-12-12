"use client";

import { useActionState } from "react";
import { createCoach, type ActionState } from "../../app/actions/users";
import type { Team } from "../../lib/types";
import AccountFields from "../AccountFields";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function CreateCoachForm({ teams }: { teams: Team[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(createCoach, {});

  if (teams.length === 0) {
    return <p className="text-sm text-slate-500">Koç eklemek için önce bir takım oluşturun.</p>;
  }

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <label className="block text-sm font-medium">
        Takım
        <select name="team_id" required defaultValue="" className={`${input} mt-1`}>
          <option value="" disabled>
            Takım seçin
          </option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </label>
      <AccountFields positionLabel="Mevki / unvan" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Ekleniyor…" : "Koç ekle"}
      </button>
    </form>
  );
}
