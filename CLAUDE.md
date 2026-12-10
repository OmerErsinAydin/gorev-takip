# Mimari Kurallar
- Yığın: Next.js (App Router), Tailwind CSS, Supabase (PostgreSQL).
- Bu proje ileride Ubuntu Server + Docker + Coolify + Cloudflare Tunnel ile self-host edilecek.
- Buluta kilitlenen (vendor-lock) eklenti veya servis kullanma.
- Tüm bağlantıları `.env.local` / ortam değişkenlerinden oku (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Dosya yollarında göreli yol kullan; sabit `vercel.app` veya `localhost` URL'si gömme.
- Veri izolasyonu için Supabase RLS (`auth.uid() = user_id`) zorunludur.