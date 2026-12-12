"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../lib/auth/session";
import { normalizePosition, type AnnouncementActionState } from "../../lib/announcements/types";
import { createClient } from "../../lib/supabase/server";

type State = AnnouncementActionState;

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

const refresh = () => {
  revalidatePath("/announcements");
  revalidatePath("/");
};

export async function addPosition(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const name = text(formData, "name").replace(/\s+/g, " ");
  if (!name) return { error: "Mevki adı zorunludur." };
  if (name.length > 40) return { error: "Mevki adı en fazla 40 karakter olabilir." };

  const { error } = await ctx.supabase.from("team_positions").insert({ team_id: ctx.teamId, name });
  if (error) {
    return { error: error.code === "23505" ? "Bu mevki zaten var." : "Mevki eklenemedi." };
  }

  refresh();
  return { success: `“${name}” mevkisi eklendi.` };
}

// Mevki silinince mevcut duyurular ve oyuncuların mevki bilgisi değişmez; yalnızca seçenek kalkar.
export async function deletePosition(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "position_id");
  if (!isUuid(id)) return { error: "Geçersiz mevki." };

  const { error } = await ctx.supabase
    .from("team_positions")
    .delete()
    .eq("id", id)
    .eq("team_id", ctx.teamId);
  if (error) return { error: "Mevki silinemedi." };

  refresh();
  return { success: "Mevki silindi." };
}

export async function createAnnouncement(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const title = text(formData, "title");
  const body = text(formData, "body");
  const target = text(formData, "target"); // "" = tüm takım, aksi halde mevki adı
  if (!title || !body) return { error: "Başlık ve içerik zorunludur." };

  let targetPosition: string | null = null;
  if (target) {
    // Hedef mevki, takımın tanımlı mevkilerinden biri olmalı; kayıt kanonik adıyla yapılır.
    const { data: positions } = await ctx.supabase
      .from("team_positions")
      .select("name")
      .eq("team_id", ctx.teamId);
    const match = (positions ?? []).find((p) => normalizePosition(p.name) === normalizePosition(target));
    if (!match) return { error: "Seçilen mevki takımınızda tanımlı değil." };
    targetPosition = match.name;
  }

  const { error } = await ctx.supabase.from("team_announcements").insert({
    team_id: ctx.teamId,
    target_type: targetPosition ? "position" : "all",
    target_position: targetPosition,
    title,
    body,
  });
  if (error) return { error: "Duyuru oluşturulamadı." };

  refresh();
  return { success: `“${title}” duyurusu yayınlandı.` };
}

export async function deleteAnnouncement(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "announcement_id");
  if (!isUuid(id)) return { error: "Geçersiz duyuru." };

  const { error } = await ctx.supabase
    .from("team_announcements")
    .delete()
    .eq("id", id)
    .eq("team_id", ctx.teamId);
  if (error) return { error: "Duyuru silinemedi." };

  refresh();
  return { success: "Duyuru silindi." };
}
