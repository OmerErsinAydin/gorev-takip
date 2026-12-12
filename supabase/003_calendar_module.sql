-- Takvim modülü: etkinlikler, yoklama, istatistik tanımları ve değerleri.
-- 001_teams_and_profiles.sql'den SONRA çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Modül yalnızca teams / profiles tablolarına ve current_app_role() / current_team_id()
-- yardımcılarına bağlıdır; başka modül tablosuna referans vermez.
-- Her satır team_id taşır; RLS ile başka takımın verisi okunamaz/yazılamaz.
-- Yetki: coach kendi takımında tam yetkili, player kendi takımında yalnızca okur,
-- admin takıma bağlı olmadığından (team_id null) bu tablolarda satır görmez, anon erişemez.

-- ---------------------------------------------------------------------------
-- Tablolar
-- ---------------------------------------------------------------------------
create table if not exists public.team_events (
  id                uuid        primary key default gen_random_uuid(),
  team_id           uuid        not null references public.teams (id) on delete cascade,
  event_type        text        not null check (event_type in ('training', 'match', 'meeting')),
  title             text        not null check (char_length(btrim(title)) > 0),
  event_date        date        not null,
  start_time        time,
  location          text,
  training_plan     text,
  match_squad       text,
  is_match_finished boolean     not null default false,
  notes             text,
  created_by        uuid        default auth.uid() references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  -- Alt tabloların (event_id, team_id) birleşik FK'si için: etkinlik ve kayıt aynı takımda olmak zorunda.
  constraint team_events_id_team_key unique (id, team_id)
);

create index if not exists team_events_team_date_idx on public.team_events (team_id, event_date);

create table if not exists public.match_stat_definitions (
  id         uuid        primary key default gen_random_uuid(),
  team_id    uuid        not null references public.teams (id) on delete cascade,
  name       text        not null check (char_length(btrim(name)) > 0),
  unit       text,
  sort_order integer     not null default 0,
  created_at timestamptz not null default now(),
  constraint match_stat_definitions_team_name_key unique (team_id, name),
  constraint match_stat_definitions_id_team_key unique (id, team_id)
);

create table if not exists public.event_attendance (
  id         uuid        primary key default gen_random_uuid(),
  team_id    uuid        not null references public.teams (id) on delete cascade,
  event_id   uuid        not null,
  player_id  uuid        not null references public.profiles (id) on delete cascade,
  status     text        not null check (status in ('present', 'absent', 'late', 'excused')),
  note       text,
  updated_at timestamptz not null default now(),
  constraint event_attendance_event_player_key unique (event_id, player_id),
  constraint event_attendance_event_fk
    foreign key (event_id, team_id) references public.team_events (id, team_id) on delete cascade
);

create index if not exists event_attendance_team_idx on public.event_attendance (team_id);

create table if not exists public.match_stat_values (
  id            uuid        primary key default gen_random_uuid(),
  team_id       uuid        not null references public.teams (id) on delete cascade,
  event_id      uuid        not null,
  definition_id uuid        not null,
  player_id     uuid        references public.profiles (id) on delete set null,
  value         numeric     not null,
  created_at    timestamptz not null default now(),
  constraint match_stat_values_event_fk
    foreign key (event_id, team_id) references public.team_events (id, team_id) on delete cascade,
  constraint match_stat_values_definition_fk
    foreign key (definition_id, team_id) references public.match_stat_definitions (id, team_id) on delete cascade
);

-- Aynı maçta, aynı parametre için oyuncu başına tek değer (upsert bu indekse dayanır).
create unique index if not exists match_stat_values_event_def_player_key
  on public.match_stat_values (event_id, definition_id, player_id);
create index if not exists match_stat_values_team_idx on public.match_stat_values (team_id);

-- ---------------------------------------------------------------------------
-- Bütünlük: yoklama / istatistikteki oyuncu, aynı takımın oyuncusu olmalı.
-- ---------------------------------------------------------------------------
create or replace function public.calendar_check_player_team()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.player_id is null then
    return new;
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = new.player_id and p.team_id = new.team_id and p.role = 'player'
  ) then
    raise exception 'Oyuncu bu takıma ait değil.' using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists event_attendance_check_player on public.event_attendance;
create trigger event_attendance_check_player
  before insert or update of player_id, team_id on public.event_attendance
  for each row execute function public.calendar_check_player_team();

drop trigger if exists match_stat_values_check_player on public.match_stat_values;
create trigger match_stat_values_check_player
  before insert or update of player_id, team_id on public.match_stat_values
  for each row execute function public.calendar_check_player_team();

-- ---------------------------------------------------------------------------
-- Yetkiler ve RLS
-- ---------------------------------------------------------------------------
alter table public.team_events            enable row level security;
alter table public.event_attendance       enable row level security;
alter table public.match_stat_definitions enable row level security;
alter table public.match_stat_values      enable row level security;

revoke all on table public.team_events            from anon;
revoke all on table public.event_attendance       from anon;
revoke all on table public.match_stat_definitions from anon;
revoke all on table public.match_stat_values      from anon;

grant select, insert, update, delete on table public.team_events            to authenticated;
grant select, insert, update, delete on table public.event_attendance       to authenticated;
grant select, insert, update, delete on table public.match_stat_definitions to authenticated;
grant select, insert, update, delete on table public.match_stat_values      to authenticated;

grant all on table public.team_events            to service_role;
grant all on table public.event_attendance       to service_role;
grant all on table public.match_stat_definitions to service_role;
grant all on table public.match_stat_values      to service_role;

-- Aynı kalıp dört tablo için: takım üyeleri okur, yalnızca koç yazar.
do $$
declare
  t text;
begin
  foreach t in array array['team_events', 'event_attendance', 'match_stat_definitions', 'match_stat_values']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select_team', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (team_id = public.current_team_id())',
      t || '_select_team', t);

    execute format('drop policy if exists %I on public.%I', t || '_insert_coach', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated
         with check (public.current_app_role() = ''coach'' and team_id = public.current_team_id())',
      t || '_insert_coach', t);

    execute format('drop policy if exists %I on public.%I', t || '_update_coach', t);
    execute format(
      'create policy %I on public.%I for update to authenticated
         using (public.current_app_role() = ''coach'' and team_id = public.current_team_id())
         with check (public.current_app_role() = ''coach'' and team_id = public.current_team_id())',
      t || '_update_coach', t);

    execute format('drop policy if exists %I on public.%I', t || '_delete_coach', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated
         using (public.current_app_role() = ''coach'' and team_id = public.current_team_id())',
      t || '_delete_coach', t);
  end loop;
end
$$;
