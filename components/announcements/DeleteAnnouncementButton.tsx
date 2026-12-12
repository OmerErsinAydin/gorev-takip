"use client";

import { useActionState, useState } from "react";
import { deleteAnnouncement } from "../../app/announcements/actions";
import type { AnnouncementActionState } from "../../lib/announcements/types";
import FormMessage from "../FormMessage";
import { buttonDanger, buttonSecondary } from "../styles";

// İki adımlı silme onayı (koç).
export default function DeleteAnnouncementButton({ announcementId }: { announcementId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState<AnnouncementActionState, FormData>(deleteAnnouncement, {});

  return confirming ? (
    <form action={action} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="announcement_id" value={announcementId} />
      <span className="mr-auto text-sm text-slate-600">Duyuru silinsin mi?</span>
      <button type="button" onClick={() => setConfirming(false)} className={buttonSecondary}>
        Vazgeç
      </button>
      <button type="submit" disabled={pending} className={buttonDanger}>
        Evet, sil
      </button>
      <FormMessage state={state} />
    </form>
  ) : (
    <div className="flex justify-end">
      <button type="button" onClick={() => setConfirming(true)} className={buttonSecondary}>
        Sil
      </button>
    </div>
  );
}
