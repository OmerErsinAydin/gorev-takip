"use server";

import { revalidatePath } from "next/cache";
import {
  isValidPassword,
  isValidUsername,
  MIN_PASSWORD_LENGTH,
  normalizeUsername,
  usernameToEmail,
} from "../../lib/auth/username";
import { requireRole } from "../../lib/auth/session";
import { createAdminClient, isServiceRoleConfigured } from "../../lib/supabase/admin";
import { createClient } from "../../lib/supabase/server";
import type { Role } from "../../lib/types";

export type ActionState = { error?: string; success?: string };

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

type NewAccount = {
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  position: string | null;
  role: Exclude<Role, "admin">;
  team_id: string;
};

// Girdiyi doğrular; hata varsa Türkçe mesaj döner.
function readAccount(formData: FormData): { error: string } | { account: Omit<NewAccount, "role" | "team_id"> } {
  const username = normalizeUsername(text(formData, "username"));
  const password = String(formData.get("password") ?? "");
  const first_name = text(formData, "first_name");
  const last_name = text(formData, "last_name");
  const position = text(formData, "position") || null;

  if (!first_name || !last_name) return { error: "Ad ve soyad zorunludur." };
  if (!isValidUsername(username)) {
    return { error: "Kullanıcı adı 3-30 karakter olmalı; yalnızca a-z, 0-9, nokta, tire ve alt çizgi kullanılabilir." };
  }
  if (!isValidPassword(password)) {
    return { error: `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalıdır.` };
  }
  return { account: { username, password, first_name, last_name, position } };
}

// Auth kullanıcısını ve profilini oluşturur; profil eklenemezse auth kullanıcısını geri siler.
// Çağıran, yetkiyi ve team_id'yi sunucuda doğrulamış olmalıdır (service role RLS'i aşar).
async function createAccount(account: NewAccount): Promise<{ error?: string }> {
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("username", account.username)
    .maybeSingle();
  if (existing) return { error: "Bu kullanıcı adı zaten kullanılıyor." };

  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email: usernameToEmail(account.username),
    password: account.password,
    email_confirm: true,
  });
  if (authError || !created.user) {
    console.error("[createAccount] auth.admin.createUser:", authError?.message);
    const taken = authError?.message.toLowerCase().includes("already");
    return { error: taken ? "Bu kullanıcı adı zaten kullanılıyor." : "Hesap oluşturulamadı." };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    username: account.username,
    first_name: account.first_name,
    last_name: account.last_name,
    role: account.role,
    team_id: account.team_id,
    position: account.position,
  });
  if (profileError) {
    console.error("[createAccount] profiles insert:", profileError.code, profileError.message);
    await admin.auth.admin.deleteUser(created.user.id);
    return {
      error:
        profileError.code === "23505"
          ? "Bu kullanıcı adı zaten kullanılıyor."
          : "Profil oluşturulamadı.",
    };
  }
  return {};
}

const configError = "Sunucuda SUPABASE_SERVICE_ROLE_KEY tanımlı değil (.env.local).";

// Admin: yalnızca yeni takım oluşturur (koç ayrıca eklenir).
export async function createTeam(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireRole("admin");
  } catch {
    return { error: "Bu işlem için yetkiniz yok." };
  }
  if (!isServiceRoleConfigured()) return { error: configError };

  const teamName = text(formData, "team_name").replace(/\s+/g, " ");
  if (!teamName) return { error: "Takım adı zorunludur." };

  const { error } = await createAdminClient().from("teams").insert({ name: teamName });
  if (error) {
    console.error("[createTeam] teams insert:", error.code, error.message);
    return { error: error.code === "23505" ? "Bu isimde bir takım zaten var." : "Takım oluşturulamadı." };
  }

  revalidatePath("/");
  return { success: `“${teamName}” takımı oluşturuldu.` };
}

// Admin: mevcut bir takıma koç ekler. Bir takımda birden fazla koç olabilir.
export async function createCoach(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireRole("admin");
  } catch {
    return { error: "Bu işlem için yetkiniz yok." };
  }
  if (!isServiceRoleConfigured()) return { error: configError };

  const teamId = text(formData, "team_id");
  if (!teamId) return { error: "Bir takım seçin." };
  const parsed = readAccount(formData);
  if ("error" in parsed) return parsed;

  // Seçilen takımın gerçekten var olduğu sunucuda doğrulanır.
  const { data: team } = await createAdminClient()
    .from("teams")
    .select("id, name")
    .eq("id", teamId)
    .maybeSingle();
  if (!team) return { error: "Seçilen takım bulunamadı." };

  const result = await createAccount({ ...parsed.account, role: "coach", team_id: team.id });
  if (result.error) return result;

  revalidatePath("/");
  return { success: `“${team.name}” takımına koç eklendi: @${parsed.account.username}` };
}

// Koç: yalnızca KENDİ takımına oyuncu ekler. team_id istemciden alınmaz.
export async function createPlayer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let teamId: string | null;
  try {
    ({ profile: { team_id: teamId } } = await requireRole("coach"));
  } catch {
    return { error: "Bu işlem için yetkiniz yok." };
  }
  if (!teamId) return { error: "Hesabınız bir takıma bağlı değil." };
  if (!isServiceRoleConfigured()) return { error: configError };

  const parsed = readAccount(formData);
  if ("error" in parsed) return parsed;

  const result = await createAccount({ ...parsed.account, role: "player", team_id: teamId });
  if (result.error) return result;

  revalidatePath("/");
  return { success: `Oyuncu eklendi: @${parsed.account.username}` };
}

// Oyuncu: kendi profilinde yalnızca telefon, yaş, boy, kilo. Kullanıcı oturumu + RLS + tetikleyici kullanılır.
export async function updateOwnProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let userId: string;
  try {
    ({ user: { id: userId } } = await requireRole("player"));
  } catch {
    return { error: "Bu işlem için yetkiniz yok." };
  }

  const number = (key: string, integer: boolean) => {
    const raw = text(formData, key).replace(",", ".");
    if (!raw) return null;
    const value = Number(raw);
    return Number.isFinite(value) && (!integer || Number.isInteger(value)) ? value : NaN;
  };

  const phone = text(formData, "phone") || null;
  const age = number("age", true);
  const height_cm = number("height_cm", true);
  const weight_kg = number("weight_kg", false);
  if ([age, height_cm, weight_kg].some((v) => v !== null && Number.isNaN(v))) {
    return { error: "Yaş ve boy tam sayı, kilo sayı olmalıdır." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ phone, age, height_cm, weight_kg })
    .eq("id", userId);
  if (error) {
    return {
      error:
        error.code === "23514"
          ? "Girilen değerler izin verilen aralığın dışında (yaş 5-100, boy 50-250 cm, kilo 10-300 kg)."
          : "Profil güncellenemedi.",
    };
  }

  revalidatePath("/");
  return { success: "Profil güncellendi." };
}
