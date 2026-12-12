-- Adım 1: Demo takımlar ve örnek kullanıcılar.
-- 001_teams_and_profiles.sql'den SONRA çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- !! YALNIZCA GELİŞTİRME / DENEME ORTAMI İÇİN !!
-- Tüm demo hesapların şifresi herkese açıktır (giriş ekranında gösterilir).
-- Canlıya geçerken bu hesapları silin (KURULUM.md > "Demo hesapları kaldırma")
-- ve NEXT_PUBLIC_SHOW_DEMO_USERS=false yapın.
--
-- Giriş e-postası = <kullanıcı adı>@app.local (lib/auth/username.ts ile aynı kural).
-- Şifre ayarı: aşağıdaki `demo_password` değerini değiştirirseniz
-- lib/demo-users.ts içindeki şifreyi de aynı değere getirin.
--
-- SQL ile auth.users satırı eklemek GoTrue sürümüne bağlıdır. Bu betik hata verirse
-- ya da yöntemi tercih etmezseniz: Dashboard > Authentication > Users > "Add user"
-- ile her kullanıcıyı <kullanıcı adı>@app.local + şifre (Auto Confirm User açık)
-- olarak elle oluşturun; ardından bu betiği tekrar çalıştırın — kullanıcı zaten
-- varsa atlanır, yalnızca takım ve profil kayıtları eklenir.

create extension if not exists pgcrypto;

do $$
declare
  demo_password constant text := 'Demo1234!';
  domain        constant text := 'app.local';
  team_a        uuid;
  team_b        uuid;
  u             record;
  uid           uuid;
begin
  insert into public.teams (name) values ('Demo Takım A')
    on conflict (lower(name)) do nothing;
  insert into public.teams (name) values ('Demo Takım B')
    on conflict (lower(name)) do nothing;

  select id into team_a from public.teams where lower(name) = lower('Demo Takım A');
  select id into team_b from public.teams where lower(name) = lower('Demo Takım B');

  for u in
    select * from (values
      ('admin',     'Ayşe',   'Yönetici', 'admin',  null::uuid, 'Sistem Yöneticisi'),
      ('koc_a',     'Mehmet', 'Koç',      'coach',  team_a,     'Baş Antrenör'),
      ('oyuncu_a1', 'Ali',    'Yıldız',   'player', team_a,     'Forvet'),
      ('oyuncu_a2', 'Can',    'Demir',    'player', team_a,     'Defans'),
      ('koc_b',     'Zeynep', 'Kaya',     'coach',  team_b,     'Baş Antrenör'),
      ('oyuncu_b1', 'Emre',   'Çelik',    'player', team_b,     'Orta Saha')
    ) as t(username, first_name, last_name, role, team_id, position)
  loop
    select id into uid from auth.users where email = u.username || '@' || domain;

    if uid is null then
      uid := gen_random_uuid();

      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change, email_change_token_new
      ) values (
        '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
        u.username || '@' || domain, crypt(demo_password, gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}', '{}', now(), now(),
        '', '', '', ''
      );

      insert into auth.identities (
        id, user_id, provider_id, identity_data, provider,
        last_sign_in_at, created_at, updated_at
      ) values (
        gen_random_uuid(), uid, uid::text,
        jsonb_build_object('sub', uid::text, 'email', u.username || '@' || domain,
                           'email_verified', true),
        'email', now(), now(), now()
      );
    end if;

    insert into public.profiles (id, username, first_name, last_name, role, team_id, position)
    values (uid, u.username, u.first_name, u.last_name, u.role, u.team_id, u.position)
    on conflict (id) do nothing;
  end loop;
end
$$;
