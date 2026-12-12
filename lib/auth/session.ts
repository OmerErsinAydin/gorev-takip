import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import type { Profile, Role } from "../types";

// Oturumdaki kullanıcı ve profili. Profil yoksa (hesap henüz hazırlanmamış) profile null döner.
export async function getSessionProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { user, profile: (data as Profile | null) ?? null };
}

// Sunucu eylemleri ve sayfalar için rol guard'ı; yetkisizse hata fırlatır / yönlendirir.
export async function requireRole(...roles: Role[]) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!session.profile || !roles.includes(session.profile.role)) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
  return { user: session.user, profile: session.profile };
}
