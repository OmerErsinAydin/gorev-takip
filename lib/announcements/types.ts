// Duyurular modülünün kendi tipleri; başka modüllere bağımlı değildir.
export type TargetType = "all" | "position";

export type TeamPosition = {
  id: string;
  team_id: string;
  name: string;
  created_at: string;
};

export type Announcement = {
  id: string;
  team_id: string;
  target_type: TargetType;
  target_position: string | null;
  title: string;
  body: string;
  created_by: string | null;
  created_at: string;
};

export type AnnouncementActionState = { error?: string; success?: string };

export const scopeLabel = (announcement: Pick<Announcement, "target_type" | "target_position">) =>
  announcement.target_type === "all" ? "Tüm Takım" : (announcement.target_position ?? "Mevki");

// Mevki eşleşmesi veritabanındaki lower(btrim()) kuralıyla aynıdır.
export const normalizePosition = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
