import "server-only";
import { createClient } from "../supabase/server";
import type { Profile } from "../types";
import { monthRange } from "./dates";
import type { Attendance, StatDefinition, StatValue, TeamEvent } from "./types";

// Tüm okumalar kullanıcı oturumuyla yapılır; RLS yalnızca kendi takımın satırlarını döndürür.
export async function loadMonth(month: string) {
  const supabase = await createClient();
  const { start, end } = monthRange(month);

  const [events, definitions, players] = await Promise.all([
    supabase
      .from("team_events")
      .select("*")
      .gte("event_date", start)
      .lt("event_date", end)
      .order("event_date")
      .order("start_time", { nullsFirst: true }),
    supabase.from("match_stat_definitions").select("*").order("sort_order").order("created_at"),
    supabase.from("profiles").select("*").eq("role", "player").order("last_name"),
  ]);

  const error = events.error ?? definitions.error ?? players.error;
  return {
    events: (events.data ?? []) as TeamEvent[],
    definitions: (definitions.data ?? []) as StatDefinition[],
    players: (players.data ?? []) as Profile[],
    error: error ? "Takvim verileri yüklenemedi." : "",
  };
}

export async function loadEventDetail(eventId: string) {
  const supabase = await createClient();
  const [attendance, stats] = await Promise.all([
    supabase.from("event_attendance").select("*").eq("event_id", eventId),
    supabase.from("match_stat_values").select("*").eq("event_id", eventId),
  ]);

  return {
    attendance: (attendance.data ?? []) as Attendance[],
    stats: ((stats.data ?? []) as StatValue[]).map((row) => ({ ...row, value: Number(row.value) })),
    error: attendance.error || stats.error ? "Etkinlik ayrıntıları yüklenemedi." : "",
  };
}
