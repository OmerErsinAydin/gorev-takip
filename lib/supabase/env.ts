// NEXT_PUBLIC_* değişkenleri derleme sırasında koda gömülür; bu yüzden tam adlarıyla okunmalıdır.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured =
  /^https?:\/\/[^\s/]+/.test(supabaseUrl) && supabaseAnonKey.length > 0;
