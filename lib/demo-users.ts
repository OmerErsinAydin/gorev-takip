// Giriş ekranındaki demo kartı için hesaplar. supabase/002_seed_demo.sql ile aynı olmalıdır.
// Üretimde NEXT_PUBLIC_SHOW_DEMO_USERS=false yaparak kart gizlenir.
export const showDemoUsers = process.env.NEXT_PUBLIC_SHOW_DEMO_USERS !== "false";

export const DEMO_PASSWORD = "Demo1234!";

export const demoUsers = [
  { username: "admin", role: "Admin", team: "Tüm takımlar" },
  { username: "koc_a", role: "Koç", team: "Demo Takım A" },
  { username: "oyuncu_a1", role: "Oyuncu", team: "Demo Takım A" },
  { username: "oyuncu_a2", role: "Oyuncu", team: "Demo Takım A" },
  { username: "koc_b", role: "Koç", team: "Demo Takım B" },
  { username: "oyuncu_b1", role: "Oyuncu", team: "Demo Takım B" },
] as const;
