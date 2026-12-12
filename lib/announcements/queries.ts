import "server-only";
import { createClient } from "../supabase/server";
import type { Announcement, TeamPosition } from "./types";

// Okumalar kullanıcı oturumuyla yapılır; RLS koça takımın tüm duyurularını,
// oyuncuya yalnızca "tüm takım" ve kendi mevkisine özel duyuruları döndürür.
export async function loadPositions() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("team_positions").select("*").order("name");
  return { positions: (data ?? []) as TeamPosition[], error: error ? "Mevkiler yüklenemedi." : "" };
}

export async function loadAnnouncements() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_announcements")
    .select("*")
    .order("created_at", { ascending: false });
  return { announcements: (data ?? []) as Announcement[], error: error ? "Duyurular yüklenemedi." : "" };
}
