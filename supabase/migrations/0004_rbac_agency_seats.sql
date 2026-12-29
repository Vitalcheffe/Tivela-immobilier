-- ═══════════════════════════════════════════════════════════════════════
-- TIVELA — RBAC 7 rôles, sièges d'agence, pitches de mandat,
-- anti-contournement (lead_unlocks) et programmes promoteurs.
-- À exécuter après 0003_multirole.sql. Idempotent.
-- Les écritures applicatives passent par le service role après contrôle RBAC.
-- ═══════════════════════════════════════════════════════════════════════

-- ———————————————————————— Profils & rôles ————————————————————————
create table if not exists user_profiles (
  user_id text primary key,
  role text not null check (role in (
    'buyer', 'seller', 'agent', 'agency_owner', 'agency_member', 'developer', 'admin'
  )),
  display_name text,
  email text,
  phone text,
  exact_address text,
  agency_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_profiles_role_idx on user_profiles(role);
create index if not exists user_profiles_agency_idx on user_profiles(agency_id);
create index if not exists user_profiles_email_idx on user_profiles(email);

-- ———————————————————————— Agences ————————————————————————
create table if not exists agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  city text not null,
  country text not null check (country in ('MA', 'AE')),
  license_number text,
  plan_tier text not null default 'starter' check (plan_tier in ('starter', 'pro', 'enterprise')),
  max_seats integer not null default 3 check (max_seats >= 1),
  verified boolean not null default false,
  owner_id text not null,
  created_at timestamptz not null default now()
);

create index if not exists agencies_owner_idx on agencies(owner_id);
create index if not exists agencies_city_idx on agencies(city);
create index if not exists agencies_verified_idx on agencies(verified);

-- ———————————————————————— Sièges ————————————————————————
create table if not exists agency_seats (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  user_id text,
  email text not null,
  seat_role text not null check (seat_role in ('owner', 'manager', 'agent', 'assistant')),
  status text not null default 'invited' check (status in ('invited', 'active', 'suspended')),
  invite_token text unique,
  invited_by text,
  created_at timestamptz not null default now()
);

create unique index if not exists agency_seats_agency_email_uidx
  on agency_seats(agency_id, lower(email));
create index if not exists agency_seats_agency_idx on agency_seats(agency_id);
create index if not exists agency_seats_user_idx on agency_seats(user_id);
create index if not exists agency_seats_status_idx on agency_seats(status);

-- ———————————————————————— Pitches de mandat ————————————————————————
create table if not exists mandate_pitches (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  seller_id text not null,
  pitcher_user_id text not null,
  agency_id uuid references agencies(id) on delete set null,
  commission_pct numeric not null check (commission_pct >= 0 and commission_pct <= 15),
  exclusivity_days integer not null default 90 check (exclusivity_days >= 0 and exclusivity_days <= 365),
  pitch_message text not null,
  marketing_plan_json jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'shortlisted', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists mandate_pitches_listing_idx on mandate_pitches(listing_id);
create index if not exists mandate_pitches_seller_idx on mandate_pitches(seller_id);
create index if not exists mandate_pitches_pitcher_idx on mandate_pitches(pitcher_user_id);
create index if not exists mandate_pitches_agency_idx on mandate_pitches(agency_id);
create index if not exists mandate_pitches_status_idx on mandate_pitches(status);
create unique index if not exists mandate_pitches_open_uidx
  on mandate_pitches(listing_id, pitcher_user_id)
  where status in ('pending', 'shortlisted', 'accepted');

-- ———————————————————————— Déblocage anti-contournement ————————————————————————
create table if not exists lead_unlocks (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  seller_id text not null,
  requester_user_id text not null,
  agency_id uuid references agencies(id) on delete set null,
  unlock_reason text not null,
  unlocked_at timestamptz not null default now()
);

create unique index if not exists lead_unlocks_listing_requester_uidx
  on lead_unlocks(listing_id, requester_user_id);
create index if not exists lead_unlocks_seller_idx on lead_unlocks(seller_id);
create index if not exists lead_unlocks_agency_idx on lead_unlocks(agency_id);
create index if not exists lead_unlocks_listing_idx on lead_unlocks(listing_id);

-- ———————————————————————— Programmes promoteurs ————————————————————————
create table if not exists developer_projects (
  id uuid primary key default gen_random_uuid(),
  developer_user_id text not null,
  title text not null,
  slug text unique not null,
  city text not null,
  zone text,
  country text not null check (country in ('MA', 'AE')),
  units_total integer not null check (units_total >= 0),
  units_available integer not null check (units_available >= 0),
  price_from_mad numeric check (price_from_mad is null or price_from_mad >= 0),
  price_from_aed numeric check (price_from_aed is null or price_from_aed >= 0),
  delivery_quarter text,
  status text not null default 'draft' check (status in ('draft', 'launching', 'selling', 'sold_out', 'delivered')),
  created_at timestamptz not null default now(),
  constraint developer_projects_units_chk check (units_available <= units_total)
);

create index if not exists developer_projects_owner_idx on developer_projects(developer_user_id);
create index if not exists developer_projects_city_idx on developer_projects(city);
create index if not exists developer_projects_status_idx on developer_projects(status);
create index if not exists developer_projects_country_idx on developer_projects(country);

-- FK profil → agence (ajoutée après création des deux tables)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'user_profiles_agency_fk'
  ) then
    alter table user_profiles
      add constraint user_profiles_agency_fk
      foreign key (agency_id) references agencies(id) on delete set null;
  end if;
end $$;

-- Horodatage profils
drop trigger if exists user_profiles_updated_at on user_profiles;
create trigger user_profiles_updated_at
  before update on user_profiles
  for each row execute function set_updated_at();

-- ———————————————————————— Helpers RLS ————————————————————————
create or replace function tivela_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from user_profiles where user_id = auth.uid()::text;
$$;

create or replace function is_tivela_role(expected text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(tivela_profile_role() = expected, false) or is_tivela_admin();
$$;

create or replace function tivela_agency_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select agency_id from user_profiles where user_id = auth.uid()::text;
$$;

-- Un agent / une agence ne voit le contact vendeur que si un pitch est accepté
-- ou qu'un lead_unlock vérifié existe pour ce listing.
create or replace function can_view_seller_contact(p_listing_id text, p_seller_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    is_tivela_admin()
    or auth.uid()::text = p_seller_id
    or exists (
      select 1 from mandate_pitches
      where listing_id = p_listing_id
        and seller_id = p_seller_id
        and status = 'accepted'
        and (
          pitcher_user_id = auth.uid()::text
          or agency_id = tivela_agency_id()
        )
    )
    or exists (
      select 1 from lead_unlocks
      where listing_id = p_listing_id
        and seller_id = p_seller_id
        and (
          requester_user_id = auth.uid()::text
          or agency_id = tivela_agency_id()
        )
    );
$$;

-- ———————————————————————— RLS ————————————————————————
alter table user_profiles enable row level security;
alter table agencies enable row level security;
alter table agency_seats enable row level security;
alter table mandate_pitches enable row level security;
alter table lead_unlocks enable row level security;
alter table developer_projects enable row level security;

drop policy if exists "service all user_profiles" on user_profiles;
drop policy if exists "own read user_profiles" on user_profiles;
drop policy if exists "admin read user_profiles" on user_profiles;
drop policy if exists "service all agencies" on agencies;
drop policy if exists "member read agencies" on agencies;
drop policy if exists "service all agency_seats" on agency_seats;
drop policy if exists "member read agency_seats" on agency_seats;
drop policy if exists "service all mandate_pitches" on mandate_pitches;
drop policy if exists "party read mandate_pitches" on mandate_pitches;
drop policy if exists "service all lead_unlocks" on lead_unlocks;
drop policy if exists "party read lead_unlocks" on lead_unlocks;
drop policy if exists "service all developer_projects" on developer_projects;
drop policy if exists "owner read developer_projects" on developer_projects;
drop policy if exists "public read published developer_projects" on developer_projects;

-- Service role : accès complet après contrôles applicatifs.
create policy "service all user_profiles" on user_profiles for all to service_role using (true) with check (true);
create policy "service all agencies" on agencies for all to service_role using (true) with check (true);
create policy "service all agency_seats" on agency_seats for all to service_role using (true) with check (true);
create policy "service all mandate_pitches" on mandate_pitches for all to service_role using (true) with check (true);
create policy "service all lead_unlocks" on lead_unlocks for all to service_role using (true) with check (true);
create policy "service all developer_projects" on developer_projects for all to service_role using (true) with check (true);

-- Lecture authentifiée bornée. Aucune policy anon : visiteurs publics exclus.
create policy "own read user_profiles"
  on user_profiles for select to authenticated
  using (user_id = auth.uid()::text or is_tivela_admin());

create policy "member read agencies"
  on agencies for select to authenticated
  using (
    is_tivela_admin()
    or owner_id = auth.uid()::text
    or id = tivela_agency_id()
  );

create policy "member read agency_seats"
  on agency_seats for select to authenticated
  using (
    is_tivela_admin()
    or user_id = auth.uid()::text
    or agency_id = tivela_agency_id()
  );

create policy "party read mandate_pitches"
  on mandate_pitches for select to authenticated
  using (
    is_tivela_admin()
    or seller_id = auth.uid()::text
    or pitcher_user_id = auth.uid()::text
    or agency_id = tivela_agency_id()
  );

create policy "party read lead_unlocks"
  on lead_unlocks for select to authenticated
  using (
    is_tivela_admin()
    or seller_id = auth.uid()::text
    or requester_user_id = auth.uid()::text
    or agency_id = tivela_agency_id()
  );

create policy "owner read developer_projects"
  on developer_projects for select to authenticated
  using (
    is_tivela_admin()
    or developer_user_id = auth.uid()::text
  );

-- Catalogue public des programmes déjà commercialisés (pas de PII vendeur).
create policy "public read published developer_projects"
  on developer_projects for select to anon, authenticated
  using (status in ('launching', 'selling', 'sold_out', 'delivered'));

-- Les colonnes téléphone / e-mail / adresse exacte de user_profiles ne sont
-- jamais exposées en clair aux agents : l'API masque via can_view_seller_contact.
-- Aucune lecture anon de user_profiles, agencies, seats, pitches, unlocks.
