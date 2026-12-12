"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../lib/auth/session";
import { itemConditions, type InventoryActionState, type ItemCondition } from "../../lib/inventory/types";
import { createClient } from "../../lib/supabase/server";

type State = InventoryActionState;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// Tam sayı; geçersizse NaN.
const integer = (formData: FormData, key: string) => {
  const raw = text(formData, key);
  return /^\d+$/.test(raw) ? Number(raw) : Number.NaN;
};

// Yalnızca koç; takım kimliği istemciden değil, koçun profilinden gelir.
// Yazmalar kullanıcı oturumuyla yapılır, RLS ve veritabanı tetikleyicileri ikinci savunma hattıdır.
async function coachContext() {
  try {
    const { profile } = await requireRole("coach");
    if (!profile.team_id) return { error: "Hesabınız bir takıma bağlı değil." } as const;
    return { teamId: profile.team_id, supabase: await createClient() } as const;
  } catch {
    return { error: "Bu işlem için yetkiniz yok." } as const;
  }
}

// Tetikleyicilerin kendi Türkçe iş kuralı mesajları (P0001) kullanıcıya gösterilir; diğerleri genel mesaj.
const dbMessage = (error: { code?: string; message: string }, fallback: string) => {
  if (error.code !== "P0001") console.error("[inventory]", error.code, error.message);
  return error.code === "P0001" ? error.message : fallback;
};

const refresh = () => revalidatePath("/inventory");

function readItem(formData: FormData) {
  const name = text(formData, "name");
  const total_quantity = integer(formData, "total_quantity");
  const condition = text(formData, "condition") as ItemCondition;
  if (!name) return { error: "Malzeme adı zorunludur." } as const;
  if (!Number.isInteger(total_quantity)) return { error: "Toplam adet 0 veya daha büyük bir tam sayı olmalıdır." } as const;
  if (!itemConditions.includes(condition)) return { error: "Geçersiz durum." } as const;
  return {
    values: {
      name,
      category: text(formData, "category") || null,
      total_quantity,
      condition,
      notes: text(formData, "notes") || null,
    },
  } as const;
}

export async function createItem(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };
  const parsed = readItem(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await ctx.supabase.from("inventory_items").insert({ team_id: ctx.teamId, ...parsed.values });
  if (error) return { error: dbMessage(error, "Malzeme eklenemedi.") };

  refresh();
  return { success: `“${parsed.values.name}” eklendi.` };
}

export async function updateItem(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "item_id");
  if (!isUuid(id)) return { error: "Geçersiz malzeme." };
  const parsed = readItem(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await ctx.supabase
    .from("inventory_items")
    .update(parsed.values)
    .eq("id", id)
    .eq("team_id", ctx.teamId);
  if (error) return { error: dbMessage(error, "Malzeme güncellenemedi.") };

  refresh();
  return { success: "Güncellendi." };
}

// Malzeme silinince ona bağlı tüm zimmet kayıtları (geçmiş dahil) da silinir.
export async function deleteItem(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "item_id");
  if (!isUuid(id)) return { error: "Geçersiz malzeme." };

  const { error } = await ctx.supabase.from("inventory_items").delete().eq("id", id).eq("team_id", ctx.teamId);
  if (error) return { error: dbMessage(error, "Malzeme silinemedi.") };

  refresh();
  return { success: "Malzeme silindi." };
}

export async function assignItem(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const itemId = text(formData, "item_id");
  const playerId = text(formData, "player_id");
  const quantity = integer(formData, "quantity");
  if (!isUuid(itemId)) return { error: "Bir malzeme seçin." };
  if (!isUuid(playerId)) return { error: "Bir oyuncu seçin." };
  if (!Number.isInteger(quantity) || quantity < 1) return { error: "Adet en az 1 olmalıdır." };

  // Kesin kontrol (stok sınırı ve aynı takım/oyuncu) veritabanı tetikleyicisindedir.
  const { error } = await ctx.supabase.from("inventory_assignments").insert({
    team_id: ctx.teamId,
    item_id: itemId,
    player_id: playerId,
    quantity,
    status: "active",
    notes: text(formData, "notes") || null,
  });
  if (error) return { error: dbMessage(error, "Zimmet verilemedi.") };

  refresh();
  return { success: "Zimmet verildi." };
}

export async function returnAssignment(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "assignment_id");
  if (!isUuid(id)) return { error: "Geçersiz zimmet." };

  const { error } = await ctx.supabase
    .from("inventory_assignments")
    .update({ status: "returned", returned_at: new Date().toISOString() })
    .eq("id", id)
    .eq("team_id", ctx.teamId)
    .eq("status", "active");
  if (error) return { error: dbMessage(error, "İade alınamadı.") };

  refresh();
  return { success: "İade alındı." };
}

export async function updateAssignmentNotes(_prev: State, formData: FormData): Promise<State> {
  const ctx = await coachContext();
  if ("error" in ctx) return { error: ctx.error };

  const id = text(formData, "assignment_id");
  if (!isUuid(id)) return { error: "Geçersiz zimmet." };

  const { error } = await ctx.supabase
    .from("inventory_assignments")
    .update({ notes: text(formData, "notes") || null })
    .eq("id", id)
    .eq("team_id", ctx.teamId);
  if (error) return { error: dbMessage(error, "Not kaydedilemedi.") };

  refresh();
  return { success: "Not kaydedildi." };
}
