-- Duyurular ve mevki yönetimi modülü.
-- 001_teams_and_profiles.sql'den SONRA çalıştırın (003'ten bağımsızdır). Tekrar çalıştırmak güvenlidir.
--
-- Modül yalnızca teams / profiles tablolarına ve current_app_role() / current_team_id()
-- yardımcılarına bağlıdır. Her satır team_id taşır; başka takımın verisi okunamaz/yazılamaz.
-- Yetki: coach kendi takımında tam yetkili. player kendi takımının mevkilerini okur ve
-- yalnızca "tüm takım" duyurularını ya da KENDİ mevkisine özel duyuruları okur.
-- admin takıma bağlı olmadığından (team_id null) bu tablolarda satır görmez; anon erişemez.
--
-- Mevki eşleşmesi: lower(btrim(...)) ile büyük/küçük harf ve baştaki/sondaki boşluktan bağımsızdır.

create table if not exists public.team_positions (
  id         uuid        primary key default gen_random_uuid(),
  team_id    uuid        not null references public.teams (id) on delete cascade,
  name       text        not null check (char_length(btrim(name)) > 0),
  created_at timestamptz not null default now(),
  constraint team_positions_team_name_key unique (team_id, name)
);

-- "Forvet" ile "forvet " aynı mevki sayılsın.
create unique index if not exists team_positions_team_name_norm_idx
  on public.team_positions (team_id, lower(btrim(name)));

create table if not exists public.team_announcements (
  id              uuid        primary key default gen_random_uuid(),
  team_id         uuid        not null references public.teams (id) on delete cascade,
  target_type     text        not null check (target_type in ('all', 'position')),
  target_position text,
  title           text        not null check (char_length(btrim(title)) > 0),
  body            text        not null check (char_length(btrim(body)) > 0),
  created_by      uuid        default auth.uid() references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  constraint team_announcements_target_check check (
    (target_type = 'all' and target_position is null)
    or (target_type = 'position' and target_position is not null and char_length(btrim(target_position)) > 0)
  )
);

create index if not exists team_announcements_team_created_idx
  on public.team_announcements (team_id, created_at desc);

-- Oyuncunun kendi mevkisi. SECURITY DEFINER: politika içinden profiles'a güvenle erişir.
create or replace function public.current_position()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select position from public.profiles where id = (select auth.uid())
$$;

revoke all on function public.current_position() from public;
grant execute on function public.current_position() to authenticated;

-- ---------------------------------------------------------------------------
-- Yetkiler ve RLS
-- ---------------------------------------------------------------------------
alter table public.team_positions     enable row level security;
alter table public.team_announcements enable row level security;

revoke all on table public.team_positions     from anon;
revoke all on table public.team_announcements from anon;
grant select, insert, update, delete on table public.team_positions     to authenticated;
grant select, insert, update, delete on table public.team_announcements to authenticated;

grant all on table public.team_positions     to service_role;
grant all on table public.team_announcements to service_role;

-- team_positions: takım üyeleri okur, yalnızca koç yazar.
drop policy if exists "team_positions_select_team" on public.team_positions;
create policy "team_positions_select_team" on public.team_positions
  for select to authenticated
  using (team_id = public.current_team_id());

drop policy if exists "team_positions_insert_coach" on public.team_positions;
create policy "team_positions_insert_coach" on public.team_positions
  for insert to authenticated
  with check (public.current_app_role() = 'coach' and team_id = public.current_team_id());

drop policy if exists "team_positions_update_coach" on public.team_positions;
create policy "team_positions_update_coach" on public.team_positions
  for update to authenticated
  using (public.current_app_role() = 'coach' and team_id = public.current_team_id())
  with check (public.current_app_role() = 'coach' and team_id = public.current_team_id());

drop policy if exists "team_positions_delete_coach" on public.team_positions;
create policy "team_positions_delete_coach" on public.team_positions
  for delete to authenticated
  using (public.current_app_role() = 'coach' and team_id = public.current_team_id());

-- team_announcements: koç takımın tüm duyurularını yönetir.
drop policy if exists "team_announcements_select_coach" on public.team_announcements;
create policy "team_announcements_select_coach" on public.team_announcements
  for select to authenticated
  using (public.current_app_role() = 'coach' and team_id = public.current_team_id());

-- Oyuncu: kendi takımının "tüm takım" duyuruları ve kendi mevkisine özel duyurular.
drop policy if exists "team_announcements_select_player" on public.team_announcements;
create policy "team_announcements_select_player" on public.team_announcements
  for select to authenticated
  using (
    public.current_app_role() = 'player'
    and team_id = public.current_team_id()
    and (
      target_type = 'all'
      or (
        target_type = 'position'
        and public.current_position() is not null
        and lower(btrim(target_position)) = lower(btrim(public.current_position()))
      )
    )
  );

drop policy if exists "team_announcements_insert_coach" on public.team_announcements;
create policy "team_announcements_insert_coach" on public.team_announcements
  for insert to authenticated
  with check (public.current_app_role() = 'coach' and team_id = public.current_team_id());

drop policy if exists "team_announcements_update_coach" on public.team_announcements;
create policy "team_announcements_update_coach" on public.team_announcements
  for update to authenticated
  using (public.current_app_role() = 'coach' and team_id = public.current_team_id())
  with check (public.current_app_role() = 'coach' and team_id = public.current_team_id());

drop policy if exists "team_announcements_delete_coach" on public.team_announcements;
create policy "team_announcements_delete_coach" on public.team_announcements
  for delete to authenticated
  using (public.current_app_role() = 'coach' and team_id = public.current_team_id());
