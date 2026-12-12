"use client";

import { useActionState } from "react";
import { updateOwnProfile, type ActionState } from "../../app/actions/users";
import type { Profile } from "../../lib/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function OwnProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateOwnProfile, {});
  const label = "block text-sm font-medium";

  return (
    <form action={action} className="space-y-3">
      <label className={label}>
        Telefon
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={profile.phone ?? ""}
          className={`${input} mt-1`}
        />
      </label>
      <div className="grid grid-cols-3 gap-2">
        <label className={label}>
          Yaş
          <input
            name="age"
            type="number"
            inputMode="numeric"
            min={5}
            max={100}
            defaultValue={profile.age ?? ""}
            className={`${input} mt-1`}
          />
        </label>
        <label className={label}>
          Boy (cm)
          <input
            name="height_cm"
            type="number"
            inputMode="numeric"
            min={50}
            max={250}
            defaultValue={profile.height_cm ?? ""}
            className={`${input} mt-1`}
          />
        </label>
        <label className={label}>
          Kilo (kg)
          <input
            name="weight_kg"
            type="number"
            inputMode="decimal"
            step="0.1"
            min={10}
            max={300}
            defaultValue={profile.weight_kg ?? ""}
            className={`${input} mt-1`}
          />
        </label>
      </div>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </button>
    </form>
  );
}
