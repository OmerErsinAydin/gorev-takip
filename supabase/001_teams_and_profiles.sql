-- Adım 1: Takımlar, profiller, roller ve RLS.
-- Supabase SQL Editor'de schema.sql'den SONRA çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Not: CLAUDE.md'deki `auth.uid() = user_id` kuralı, profiles tablosunda
-- `auth.uid() = id` olarak uygulanır (id zaten auth.users.id'dir).
-- Takımlar birbirinden bağımsızdır; takımlar arası bağlantı tablosu yoktur.
-- Bir kişi birden fazla takımda görev alacaksa her takım için ayrı hesap açılır.

create table if not exists public.teams (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null check (char_length(btrim(name)) > 0),
  created_at timestamptz not null default now()
);

create unique index if not exists teams_name_lower_idx on public.teams (lower(name));

create table if not exists public.profiles (
  id         uuid        primary key references auth.users (id) on delete cascade,
  username   text        not null unique
             check (username = lower(username) and username ~ '^[a-z0-9._-]{3,30}$'),
  first_name text        not null check (char_length(btrim(first_name)) > 0),
  last_name  text        not null check (char_length(btrim(last_name)) > 0),
  role       text        not null check (role in ('admin', 'coach', 'player')),
  team_id    uuid        references public.teams (id) on delete cascade,
  position   text,
  phone      text,
  age        integer     check (age between 5 and 100),
  height_cm  integer     check (height_cm between 50 and 250),
  weight_kg  numeric(5,1) check (weight_kg between 10 and 300),
  created_at timestamptz not null default now(),
  -- Admin takıma bağlı değildir; koç ve oyuncu her zaman bir takıma bağlıdır.
  constraint profiles_team_required check (role = 'admin' or team_id is not null)
);

create index if not exists profiles_team_id_idx on public.profiles (team_id);

-- ---------------------------------------------------------------------------
-- Yardımcı fonksiyonlar. SECURITY DEFINER olmaları, profiles politikalarının
-- kendi tablosunu okurken sonsuz özyinelemeye düşmesini engeller.
-- ---------------------------------------------------------------------------
create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create or replace function public.current_team_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select team_id from public.profiles where id = (select auth.uid())
$$;

revoke all on function public.current_app_role() from public;
revoke all on function public.current_team_id() from public;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.current_team_id() to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.teams    enable row level security;
alter table public.profiles enable row level security;

revoke all on table public.teams    from anon;
revoke all on table public.profiles from anon;
grant select, insert, update, delete on table public.teams    to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
-- Sunucu eylemleri (hesap oluşturma) service_role ile çalışır. service_role RLS'i aşar
-- ama tablo yetkisi gerektirir; yeni Supabase projelerinde otomatik verilmeyebilir.
grant all on table public.teams    to service_role;
grant all on table public.profiles to service_role;

-- teams: admin her şeyi yönetir; koç ve oyuncu yalnızca kendi takımını görür.
drop policy if exists "teams_admin_all" on public.teams;
create policy "teams_admin_all" on public.teams
  for all to authenticated
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

drop policy if exists "teams_select_own_team" on public.teams;
create policy "teams_select_own_team" on public.teams
  for select to authenticated
  using (id = public.current_team_id());

-- profiles: SELECT
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    public.current_app_role() = 'admin'
    or id = (select auth.uid())
    or team_id = public.current_team_id()
  );

-- profiles: INSERT (koç yalnızca kendi takımına oyuncu ekler)
drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin" on public.profiles
  for insert to authenticated
  with check (public.current_app_role() = 'admin');

drop policy if exists "profiles_insert_coach" on public.profiles;
create policy "profiles_insert_coach" on public.profiles
  for insert to authenticated
  with check (
    public.current_app_role() = 'coach'
    and role = 'player'
    and team_id = public.current_team_id()
  );

-- profiles: UPDATE (hangi sütunların değişebileceğini aşağıdaki tetikleyici kısıtlar)
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

drop policy if exists "profiles_update_coach" on public.profiles;
create policy "profiles_update_coach" on public.profiles
  for update to authenticated
  using (
    public.current_app_role() = 'coach'
    and team_id = public.current_team_id()
    and (role = 'player' or id = (select auth.uid()))
  )
  with check (
    team_id = public.current_team_id()
    and (role = 'player' or id = (select auth.uid()))
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- profiles: DELETE
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated
  using (public.current_app_role() = 'admin');

drop policy if exists "profiles_delete_coach" on public.profiles;
create policy "profiles_delete_coach" on public.profiles
  for delete to authenticated
  using (
    public.current_app_role() = 'coach'
    and role = 'player'
    and team_id = public.current_team_id()
  );

-- ---------------------------------------------------------------------------
-- Sütun koruması. RLS satır bazlıdır; rol/takım yükseltmesini ve oyuncunun
-- ad/mevki gibi alanlarını değiştirmesini bu tetikleyici engeller.
--  * auth.uid() null (service role / SQL Editor) ve admin: serbest.
--  * Diğerleri: id, username, role, team_id değiştirilemez.
--  * Oyuncu kendi satırında yalnızca phone, age, height_cm, weight_kg değiştirir.
-- ---------------------------------------------------------------------------
create or replace function public.profiles_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or public.current_app_role() = 'admin' then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.username is distinct from old.username
     or new.role is distinct from old.role
     or new.team_id is distinct from old.team_id then
    raise exception 'Kullanıcı adı, rol ve takım değiştirilemez.' using errcode = '42501';
  end if;

  if public.current_app_role() = 'player'
     and (new.first_name is distinct from old.first_name
          or new.last_name is distinct from old.last_name
          or new.position is distinct from old.position) then
    raise exception 'Oyuncular yalnızca telefon, yaş, boy ve kilo alanlarını güncelleyebilir.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();
