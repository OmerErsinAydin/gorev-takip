"use client";

import { useActionState } from "react";
import { createAnnouncement } from "../../app/announcements/actions";
import type { AnnouncementActionState, TeamPosition } from "../../lib/announcements/types";
import FormMessage from "../FormMessage";
import { buttonPrimary, input } from "../styles";

export default function AnnouncementForm({ positions }: { positions: TeamPosition[] }) {
  const [state, action, pending] = useActionState<AnnouncementActionState, FormData>(createAnnouncement, {});
  const label = "block text-sm font-medium";

  return (
    <form key={state.success ?? "form"} action={action} className="space-y-3">
      <label className={label}>
        Hedef
        <select name="target" defaultValue="" className={`${input} mt-1`}>
          <option value="">Tüm Takım</option>
          {positions.map((position) => (
            <option key={position.id} value={position.name}>
              Mevki: {position.name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Başlık
        <input name="title" required maxLength={120} className={`${input} mt-1`} />
      </label>
      <label className={label}>
        İçerik
        <textarea name="body" required rows={4} className={`${input} mt-1`} />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {pending ? "Yayınlanıyor…" : "Duyuru yayınla"}
      </button>
    </form>
  );
}
