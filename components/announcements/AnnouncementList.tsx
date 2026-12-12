import { scopeLabel, type Announcement } from "../../lib/announcements/types";
import EmptyState from "../EmptyState";
import { MegaphoneIcon } from "../Icons";
import { scopeBadge } from "../styles";
import DeleteAnnouncementButton from "./DeleteAnnouncementButton";

// Duyuru listesi. Koç görünümünde silme düğmesi çıkar; oyuncu görünümü salt okunurdur.
export default function AnnouncementList({
  announcements,
  canManage,
  emptyText,
}: {
  announcements: Announcement[];
  canManage: boolean;
  emptyText: string;
}) {
  if (announcements.length === 0) {
    return (
      <EmptyState
        icon={<MegaphoneIcon />}
        title={emptyText}
        hint={canManage ? "Yukarıdaki formdan ilk duyuruyu yayınlayın." : "Koçunuz duyuru yayınladığında burada görünür."}
      />
    );
  }

  return (
    <ul className="space-y-3">
      {announcements.map((announcement) => (
        <li key={announcement.id} className="rounded-lg border border-slate-200 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={scopeBadge[announcement.target_type]}>{scopeLabel(announcement)}</span>
            <span className="text-xs text-slate-500">{new Date(announcement.created_at).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
          <h3 className="mt-1 break-words font-medium">{announcement.title}</h3>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{announcement.body}</p>
          {canManage && (
            <div className="mt-2">
              <DeleteAnnouncementButton announcementId={announcement.id} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
