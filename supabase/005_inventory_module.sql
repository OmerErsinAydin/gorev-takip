-- Envanter ve zimmet takibi modülü.
-- 001_teams_and_profiles.sql'den SONRA çalıştırın (003/004'ten bağımsızdır). Tekrar çalıştırmak güvenlidir.
--
-- Modül yalnızca teams / profiles tablolarına ve current_app_role() / current_team_id()
-- yardımcılarına bağlıdır. Her satır team_id taşır; başka takımın verisi okunamaz/yazılamaz.
-- Yetki: coach kendi takımında tam yetkili, player kendi takımında yalnızca okur,
-- admin takıma bağlı olmadığından (team_id null) satır görmez, anon erişemez.
--
-- Bütünlük (veritabanı düzeyinde, uygulama hatası olsa bile geçerli):
--  * Zimmet, aynı takımın malzemesine ve aynı takımın OYUNCUSUNA verilir.
--  * Bir malzemenin aktif zimmetleri toplamı total_quantity'yi aşamaz.
--  * total_quantity, aktif zimmet toplamının altına düşürülemez.

create table if not exists public.inventory_items (
  id             uuid        primary key default gen_random_uuid(),
  team_id        uuid        not null references public.teams (id) on delete cascade,
  name           text        not null check (char_length(btrim(name)) > 0),
  category       text,
  total_quantity integer     not null check (total_quantity >= 0),
  condition      text        not null default 'good'
                 check (condition in ('new', 'good', 'worn', 'maintenance')),
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- Zimmet kayıtlarının (item_id, team_id) birleşik FK'si için.
  constraint inventory_items_id_team_key unique (id, team_id)
);

create index if not exists inventory_items_team_idx on public.inventory_items (team_id);

create table if not exists public.inventory_assignments (
  id          uuid        primary key default gen_random_uuid(),
  team_id     uuid        not null references public.teams (id) on delete cascade,
  item_id     uuid        not null,
  player_id   uuid        not null references public.profiles (id) on delete cascade,
  quantity    integer     not null check (quantity > 0),
  status      text        not null default 'active' check (status in ('active', 'returned')),
  notes       text,
  assigned_at timestamptz not null default now(),
  returned_at timestamptz,
  constraint inventory_assignments_item_fk
    foreign key (item_id, team_id) references public.inventory_items (id, team_id) on delete cascade,
  constraint inventory_assignments_returned_check check (
    (status = 'active' and returned_at is null)
    or (status = 'returned' and returned_at is not null)
  )
);

create index if not exists inventory_assignments_team_idx   on public.inventory_assignments (team_id);
create index if not exists inventory_assignments_item_idx   on public.inventory_assignments (item_id, status);
create index if not exists inventory_assignments_player_idx on public.inventory_assignments (player_id, status);

-- ---------------------------------------------------------------------------
-- Tetikleyiciler
-- ---------------------------------------------------------------------------
create or replace function public.inventory_items_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned integer;
begin
  new.updated_at := now();

  if tg_op = 'UPDATE' and new.total_quantity < old.total_quantity then
    select coalesce(sum(quantity), 0) into assigned
    from public.inventory_assignments
    where item_id = old.id and status = 'active';

    if new.total_quantity < assigned then
      raise exception 'Toplam adet, aktif zimmet toplamından (%) az olamaz.', assigned;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists inventory_items_before_write on public.inventory_items;
create trigger inventory_items_before_write
  before insert or update on public.inventory_items
  for each row execute function public.inventory_items_before_write();

create or replace function public.inventory_assignments_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  stock    integer;
  assigned integer;
begin
  -- Oyuncu aynı takımın oyuncusu olmalı.
  if not exists (
    select 1 from public.profiles p
    where p.id = new.player_id and p.team_id = new.team_id and p.role = 'player'
  ) then
    raise exception 'Zimmet yalnızca takımdaki bir oyuncuya verilebilir.';
  end if;

  -- İade tarihi durumdan türetilir.
  if new.status = 'returned' then
    new.returned_at := coalesce(new.returned_at, now());
  else
    new.returned_at := null;
  end if;

  -- Aktif zimmetler toplamı stoğu aşamaz. Eşzamanlı işlemlere karşı malzeme satırı kilitlenir.
  if new.status = 'active' then
    select total_quantity into stock
    from public.inventory_items
    where id = new.item_id and team_id = new.team_id
    for update;

    select coalesce(sum(quantity), 0) into assigned
    from public.inventory_assignments
    where item_id = new.item_id and status = 'active'
      and (tg_op = 'INSERT' or id <> new.id);

    if assigned + new.quantity > stock then
      raise exception 'Yetersiz stok: müsait adet %, istenen %.', greatest(stock - assigned, 0), new.quantity;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists inventory_assignments_before_write on public.inventory_assignments;
create trigger inventory_assignments_before_write
  before insert or update on public.inventory_assignments
  for each row execute function public.inventory_assignments_before_write();

-- ---------------------------------------------------------------------------
-- Yetkiler ve RLS
-- ---------------------------------------------------------------------------
alter table public.inventory_items       enable row level security;
alter table public.inventory_assignments enable row level security;

revoke all on table public.inventory_items       from anon;
revoke all on table public.inventory_assignments from anon;
grant select, insert, update, delete on table public.inventory_items       to authenticated;
grant select, insert, update, delete on table public.inventory_assignments to authenticated;

grant all on table public.inventory_items       to service_role;
grant all on table public.inventory_assignments to service_role;

-- Aynı kalıp iki tablo için: takım üyeleri okur, yalnızca koç yazar.
do $$
declare
  t text;
begin
  foreach t in array array['inventory_items', 'inventory_assignments']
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
