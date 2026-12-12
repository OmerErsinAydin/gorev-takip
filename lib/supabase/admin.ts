import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

// SUPABASE_SERVICE_ROLE_KEY yalnızca sunucuda okunur (NEXT_PUBLIC_ öneki YOK).
// Bu dosya "server-only" ile işaretlidir; istemci koduna alınırsa derleme hata verir.
// RLS'i aşar: yalnızca yetkisi önceden doğrulanmış sunucu eylemlerinden çağırın.
export const isServiceRoleConfigured = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY tanımlı değil.");

  return createSupabaseClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
