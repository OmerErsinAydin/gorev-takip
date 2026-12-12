import "server-only";
import { createClient } from "../supabase/server";
import type { Profile } from "../types";
import type { Assignment, InventoryItem } from "./types";

// Okumalar kullanıcı oturumuyla yapılır; RLS yalnızca kendi takımın satırlarını döndürür.
export async function loadInventory() {
  const supabase = await createClient();
  const [items, assignments, players] = await Promise.all([
    supabase.from("inventory_items").select("*").order("name"),
    supabase.from("inventory_assignments").select("*").order("assigned_at", { ascending: false }),
    supabase.from("profiles").select("*").eq("role", "player").order("last_name"),
  ]);

  const failed = items.error ?? assignments.error ?? players.error;
  return {
    items: (items.data ?? []) as InventoryItem[],
    assignments: (assignments.data ?? []) as Assignment[],
    players: (players.data ?? []) as Profile[],
    error: failed ? "Envanter verileri yüklenemedi." : "",
  };
}
