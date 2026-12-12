"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "../../lib/auth/session";
import { isValidDate, monthOf } from "../../lib/calendar/dates";
import { calendarHref } from "../../lib/calendar/links";
import {
  attendanceStatuses,
  eventTypes,
  type AttendanceStatus,
  type CalendarActionState,
  type EventType,
} from "../../lib/calendar/types";
import { createClient } from "../../lib/supabase/server";

type State = CalendarActionState;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// Yalnızca koç; takım kimliği istemciden değil, koçun profilinden gelir.
// Yazmalar kullanıcı oturumuyla yapılır, RLS ikinci savunma hattıdır.
async function coachContext() {
  try {
    const { profile } = await requireRole("coach");
    if (!profile.team_id) return { error: "Hesabınız bir takıma bağlı değil." } as const;
    return { teamId: profile.team_id, supabase: await createClient() } as const;
  } catch {
    return { error: "Bu işlem için yetkiniz yok." } as const;
  }
}

const saved = (path = "/calendar") => revalidatePath(path);

export async function createEvent(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const event_type = text(formData, "event_type") as EventType;
  const title = text(formData, "title");
  const event_date = text(formData, "event_date");
  const start_time = text(formData, "start_time");

  if (!eventTypes.includes(event_type)) return { error: "Geçersiz etkinlik türü." };
  if (!title) return { error: "Başlık zorunludur." };
  if (!isValidDate(event_date)) return { error: "Geçerli bir tarih girin." };
  if (start_time && !/^\d{2}:\d{2}$/.test(start_time)) return { error: "Geçersiz saat." };

  const { data, error } = await ctx.supabase
    .from("team_events")
    .insert({
      team_id: ctx.teamId,
      event_type,
      title,
      event_date,
      start_time: start_time || null,
      location: text(formData, "location") || null,
      notes: text(formData, "notes") || null,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Etkinlik eklenemedi." };

  redirect(calendarHref({ month: monthOf(event_date), date: event_date, event: data.id }));
}

export async function deleteEvent(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const eventId = text(formData, "event_id");
  const date = text(formData, "date");
  if (!isUuid(eventId)) return { error: "Geçersiz etkinlik." };

  const { error } = await ctx.supabase
    .from("team_events")
    .delete()
    .eq("id", eventId)
    .eq("team_id", ctx.teamId);
  if (error) return { error: "Etkinlik silinemedi." };

  redirect(isValidDate(date) ? calendarHref({ month: monthOf(date), date }) : calendarHref({}));
}

// Antrenman planı / maç kadrosu / bitti işareti: formda hangi alan varsa yalnızca o güncellenir.
export async function saveEventDetails(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const eventId = text(formData, "event_id");
  if (!isUuid(eventId)) return { error: "Geçersiz etkinlik." };

  const changes: Record<string, string | boolean | null> = {};
  if (formData.has("training_plan")) changes.training_plan = text(formData, "training_plan") || null;
  if (formData.has("match_squad")) changes.match_squad = text(formData, "match_squad") || null;
  if (formData.has("is_match_finished")) changes.is_match_finished = text(formData, "is_match_finished") === "true";
  if (Object.keys(changes).length === 0) return { error: "Kaydedilecek değişiklik yok." };

  const { error } = await ctx.supabase
    .from("team_events")
    .update(changes)
    .eq("id", eventId)
    .eq("team_id", ctx.teamId);
  if (error) return { error: "Kaydedilemedi." };

  saved();
  return { success: "Kaydedildi." };
}

export async function saveAttendance(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const eventId = text(formData, "event_id");
  if (!isUuid(eventId)) return { error: "Geçersiz etkinlik." };

  // Yalnızca takımın gerçek oyuncuları işlenir; formdaki başka kimlikler yok sayılır.
  const { data: players } = await ctx.supabase
    .from("profiles")
    .select("id")
    .eq("role", "player")
    .eq("team_id", ctx.teamId);

  const upserts: object[] = [];
  const removals: string[] = [];
  for (const { id } of players ?? []) {
    const status = text(formData, `status_${id}`);
    if (!status) {
      removals.push(id);
    } else if (attendanceStatuses.includes(status as AttendanceStatus)) {
      upserts.push({
        team_id: ctx.teamId,
        event_id: eventId,
        player_id: id,
        status,
        note: text(formData, `note_${id}`) || null,
        updated_at: new Date().toISOString(),
      });
    } else {
      return { error: "Geçersiz katılım durumu." };
    }
  }

  if (upserts.length > 0) {
    const { error } = await ctx.supabase
      .from("event_attendance")
      .upsert(upserts, { onConflict: "event_id,player_id" });
    if (error) return { error: "Yoklama kaydedilemedi." };
  }
  if (removals.length > 0) {
    const { error } = await ctx.supabase
      .from("event_attendance")
      .delete()
      .eq("event_id", eventId)
      .eq("team_id", ctx.teamId)
      .in("player_id", removals);
    if (error) return { error: "Yoklama kaydedilemedi." };
  }

  saved();
  return { success: "Yoklama kaydedildi." };
}

export async function createStatDefinition(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const name = text(formData, "name");
  if (!name) return { error: "Parametre adı zorunludur." };

  const { data: last } = await ctx.supabase
    .from("match_stat_definitions")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await ctx.supabase.from("match_stat_definitions").insert({
    team_id: ctx.teamId,
    name,
    unit: text(formData, "unit") || null,
    sort_order: (last?.sort_order ?? 0) + 1,
  });
  if (error) {
    return { error: error.code === "23505" ? "Bu isimde bir parametre zaten var." : "Parametre eklenemedi." };
  }

  saved();
  return { success: `“${name}” parametresi eklendi.` };
}

export async function deleteStatDefinition(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "definition_id");
  if (!isUuid(id)) return { error: "Geçersiz parametre." };

  // Parametre silinince ona bağlı tüm istatistik değerleri de silinir (cascade).
  const { error } = await ctx.supabase
    .from("match_stat_definitions")
    .delete()
    .eq("id", id)
    .eq("team_id", ctx.teamId);
  if (error) return { error: "Parametre silinemedi." };

  saved();
  return { success: "Parametre silindi." };
}

// Alan adı: v_<tanımId>_<oyuncuId>. Boş bırakılan hücre kaydı siler.
export async function saveMatchStats(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const eventId = text(formData, "event_id");
  if (!isUuid(eventId)) return { error: "Geçersiz etkinlik." };

  const { data: event } = await ctx.supabase
    .from("team_events")
    .select("event_type, is_match_finished")
    .eq("id", eventId)
    .eq("team_id", ctx.teamId)
    .maybeSingle();
  if (!event || event.event_type !== "match" || !event.is_match_finished) {
    return { error: "İstatistik yalnızca biten maçlara girilebilir." };
  }

  const [{ data: players }, { data: definitions }] = await Promise.all([
    ctx.supabase.from("profiles").select("id").eq("role", "player").eq("team_id", ctx.teamId),
    ctx.supabase.from("match_stat_definitions").select("id").eq("team_id", ctx.teamId),
  ]);

  const upserts: object[] = [];
  const kept = new Set<string>();
  for (const { id: definition_id } of definitions ?? []) {
    for (const { id: player_id } of players ?? []) {
      const raw = text(formData, `v_${definition_id}_${player_id}`).replace(",", ".");
      if (!raw) continue;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) {
        return { error: "İstatistik değerleri 0 veya daha büyük sayı olmalıdır." };
      }
      upserts.push({ team_id: ctx.teamId, event_id: eventId, definition_id, player_id, value });
      kept.add(`${definition_id}_${player_id}`);
    }
  }

  if (upserts.length > 0) {
    const { error } = await ctx.supabase
      .from("match_stat_values")
      .upsert(upserts, { onConflict: "event_id,definition_id,player_id" });
    if (error) return { error: "İstatistikler kaydedilemedi." };
  }
  // Boş bırakılan hücrelerin mevcut kayıtlarını sil.
  const { data: existing } = await ctx.supabase
    .from("match_stat_values")
    .select("id, definition_id, player_id")
    .eq("event_id", eventId)
    .eq("team_id", ctx.teamId)
    .not("player_id", "is", null);
  const staleIds = (existing ?? [])
    .filter((row) => !kept.has(`${row.definition_id}_${row.player_id}`))
    .map((row) => row.id);
  if (staleIds.length > 0) {
    const { error } = await ctx.supabase.from("match_stat_values").delete().in("id", staleIds);
    if (error) return { error: "İstatistikler kaydedilemedi." };
  }

  saved();
  return { success: "İstatistikler kaydedildi." };
}
