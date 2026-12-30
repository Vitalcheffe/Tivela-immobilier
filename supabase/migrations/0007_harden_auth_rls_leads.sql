-- Tivela — profils à l'inscription, RLS catalogue, annuaire public, leads assignés.
-- À exécuter après 0006_widen_leads_status.sql et 20261230_purge_demo_data.sql.
-- Idempotent. Ne pas appliquer automatiquement : l'opérateur l'exécute dans Supabase.

-- Colonnes démo (no-op si la purge a déjà tourné)
alter table public.agencies
  add column if not exists is_demo boolean not null default false;
alter table public.developer_projects
  add column if not exists is_demo boolean not null default false;
alter table public.properties
  add column if not exists is_demo boolean not null default true;
alter table public.developers
  add column if not exists is_demo boolean not null default false;

-- ———————————————————————— Profils ————————————————————————
create or replace function public.tivela_signup_role(raw text)
returns text
language sql
immutable
as $$
  select case
    when raw in ('buyer', 'seller', 'agent', 'agency_owner', 'developer') then raw
    else 'buyer'
  end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (user_id, role, display_name, email)
  values (
    new.id::text,
    public.tivela_signup_role(new.raw_user_meta_data->>'role'),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    new.email
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Comptes déjà créés avant le trigger : profil depuis les métadonnées, jamais admin.
insert into public.user_profiles (user_id, role, display_name, email)
select
  u.id::text,
  public.tivela_signup_role(u.raw_user_meta_data->>'role'),
  nullif(u.raw_user_meta_data->>'full_name', ''),
  u.email
from auth.users u
on conflict (user_id) do nothing;

-- ———————————————————————— Leads assignés ————————————————————————
alter table public.leads
  add column if not exists assigned_agency_id uuid references public.agencies(id) on delete set null;
alter table public.leads
  add column if not exists assigned_user_id text;

create index if not exists leads_assigned_agency_idx on public.leads(assigned_agency_id);
create index if not exists leads_assigned_user_idx on public.leads(assigned_user_id);

-- ———————————————————————— RLS catalogue ————————————————————————
drop policy if exists "public read developers" on public.developers;
create policy "public read developers"
  on public.developers for select
  to anon, authenticated
  using (is_demo = false);

drop policy if exists "public read properties" on public.properties;
create policy "public read properties"
  on public.properties for select
  to anon, authenticated
  using (is_demo = false);

drop policy if exists "public read published developer_projects" on public.developer_projects;
create policy "public read published developer_projects"
  on public.developer_projects for select
  to anon, authenticated
  using (
    is_demo = false
    and status in ('launching', 'selling', 'sold_out', 'delivered')
  );

-- Annuaire : uniquement les agences vérifiées, hors démo. owner_id reste lisible
-- au niveau ligne ; l'app publique ne sélectionne pas cette colonne.
drop policy if exists "public read verified agencies" on public.agencies;
create policy "public read verified agencies"
  on public.agencies for select
  to anon, authenticated
  using (verified = true and is_demo = false);

-- ———————————————————————— market_zones ————————————————————————
alter table public.market_zones enable row level security;

drop policy if exists "public read active market_zones" on public.market_zones;
create policy "public read active market_zones"
  on public.market_zones for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "service all market_zones" on public.market_zones;
create policy "service all market_zones"
  on public.market_zones for all
  to service_role
  using (true)
  with check (true);

revoke insert, update, delete on public.market_zones from anon, authenticated;
grant select on public.market_zones to anon, authenticated;
grant all on public.market_zones to service_role;

-- ———————————————————————— Lecture leads assignés ————————————————————————
-- L'app lit via le service role après contrôle RBAC. Ces policies bornent
-- aussi un accès authentifié direct.
drop policy if exists "assignee read leads" on public.leads;
create policy "assignee read leads"
  on public.leads for select
  to authenticated
  using (
    is_tivela_admin()
    or assigned_user_id = auth.uid()::text
    or (
      assigned_agency_id is not null
      and assigned_agency_id = tivela_agency_id()
    )
  );
