-- Tivela 0015 — moteur d'offre : jobs PDF, import, flux, veille marché.
-- À appliquer après 0014. Service role pour les écritures ; RLS activée partout.
-- Déjà appliquée en production sous le nom 0013_catalog_supply_engine ; le SQL est idempotent.

-- Colonnes catalogue utiles à l'extraction et aux flux.
alter table public.developer_projects add column if not exists agency_id uuid references public.agencies(id) on delete set null;
alter table public.developer_projects add column if not exists address text;
alter table public.developer_projects add column if not exists lat double precision;
alter table public.developer_projects add column if not exists lng double precision;
alter table public.developer_projects add column if not exists title_fr text;
alter table public.developer_projects add column if not exists title_en text;
alter table public.developer_projects add column if not exists title_ar text;
alter table public.developer_projects add column if not exists description_fr text;
alter table public.developer_projects add column if not exists description_en text;
alter table public.developer_projects add column if not exists description_ar text;
alter table public.developer_projects add column if not exists developer_name text;
alter table public.developer_projects add column if not exists amenities_fr text[] not null default '{}';
alter table public.developer_projects add column if not exists amenities_en text[] not null default '{}';
alter table public.developer_projects add column if not exists amenities_ar text[] not null default '{}';
alter table public.developer_projects add column if not exists unit_types jsonb not null default '[]';
alter table public.developer_projects add column if not exists cover_src text;
alter table public.developer_projects add column if not exists currency text;
alter table public.developer_projects add column if not exists field_confidence jsonb not null default '{}';
alter table public.developer_projects add column if not exists extraction_job_id uuid;
alter table public.developer_projects add column if not exists source text not null default 'manual';
alter table public.developer_projects add column if not exists external_ref text;

alter table public.properties add column if not exists address text;
alter table public.properties add column if not exists external_ref text;
alter table public.properties add column if not exists feed_id uuid;
alter table public.properties add column if not exists source text not null default 'manual';
alter table public.properties add column if not exists unpublished_at timestamptz;

create unique index if not exists properties_feed_external_uidx
  on public.properties (feed_id, external_ref)
  where feed_id is not null and external_ref is not null;

create index if not exists developer_projects_agency_idx on public.developer_projects (agency_id);
create index if not exists developer_projects_extraction_idx on public.developer_projects (extraction_job_id);

-- Jobs asynchrones (brochure, import, flux, images).
create table if not exists public.catalog_jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('brochure', 'import', 'feed_sync', 'image_rehost')),
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
  owner_user_id text,
  agency_id uuid references public.agencies(id) on delete set null,
  actor_role text,
  payload jsonb not null default '{}',
  result jsonb not null default '{}',
  error text,
  attempts integer not null default 0,
  max_attempts integer not null default 4,
  locked_at timestamptz,
  locked_by text,
  run_after timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists catalog_jobs_status_run_idx on public.catalog_jobs (status, run_after);
create index if not exists catalog_jobs_owner_idx on public.catalog_jobs (owner_user_id, created_at desc);

drop trigger if exists catalog_jobs_updated_at on public.catalog_jobs;
create trigger catalog_jobs_updated_at
  before update on public.catalog_jobs
  for each row execute function set_updated_at();

-- Lots d'import CSV / Excel.
create table if not exists public.import_batches (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.catalog_jobs(id) on delete set null,
  owner_user_id text not null,
  agency_id uuid references public.agencies(id) on delete set null,
  filename text,
  mapping jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'validating', 'ready', 'applied', 'failed')),
  row_count integer not null default 0,
  error_count integer not null default 0,
  report jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.import_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.import_batches(id) on delete cascade,
  row_number integer not null,
  raw jsonb not null default '{}',
  normalized jsonb,
  errors text[] not null default '{}',
  listing_id text,
  created_at timestamptz not null default now()
);

create index if not exists import_rows_batch_idx on public.import_rows (batch_id, row_number);

-- Flux XML / JSON distants.
create table if not exists public.listing_feeds (
  id uuid primary key default gen_random_uuid(),
  owner_user_id text not null,
  agency_id uuid references public.agencies(id) on delete set null,
  name text not null,
  url text not null,
  format text not null default 'auto' check (format in ('auto', 'xml', 'json')),
  mapping jsonb not null default '{}',
  active boolean not null default true,
  last_sync_at timestamptz,
  last_status text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listing_feeds_owner_idx on public.listing_feeds (owner_user_id);
create index if not exists listing_feeds_active_idx on public.listing_feeds (active) where active = true;

alter table public.properties
  drop constraint if exists properties_feed_fk;
alter table public.properties
  add constraint properties_feed_fk
  foreign key (feed_id) references public.listing_feeds(id) on delete set null;

create table if not exists public.feed_sync_runs (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references public.listing_feeds(id) on delete cascade,
  job_id uuid references public.catalog_jobs(id) on delete set null,
  status text not null default 'running' check (status in ('running', 'succeeded', 'failed')),
  created_count integer not null default 0,
  updated_count integer not null default 0,
  unpublished_count integer not null default 0,
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

-- Veille marché : agrégats publics uniquement + leads internes.
create table if not exists public.market_intel_runs (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'running' check (status in ('running', 'succeeded', 'failed', 'partial')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  summary jsonb not null default '{}'
);

create table if not exists public.market_intel_events (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.market_intel_runs(id) on delete cascade,
  adapter text not null,
  level text not null default 'info' check (level in ('info', 'warn', 'error')),
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists market_intel_events_run_idx on public.market_intel_events (run_id, created_at);

create table if not exists public.market_intel_aggregates (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.market_intel_runs(id) on delete set null,
  source_site text not null,
  country text not null check (country in ('MA', 'AE')),
  city text not null,
  zone text,
  property_type text not null,
  currency text not null check (currency in ('MAD', 'AED')),
  price_per_sqm_median numeric,
  listing_volume integer,
  sample_count integer not null default 0,
  trend_pct numeric,
  period text not null,
  collected_at timestamptz not null default now()
);

create index if not exists market_intel_aggregates_lookup_idx
  on public.market_intel_aggregates (city, zone, property_type, collected_at desc);

create table if not exists public.market_intel_leads (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.market_intel_runs(id) on delete set null,
  source_site text not null,
  programme_name text not null,
  developer_name text,
  city text not null,
  country text not null check (country in ('MA', 'AE')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (source_site, programme_name, city)
);

-- Vue publique : agrégats Tivela, sans nom de portail concurrent.
create or replace view public.market_intel_public as
select
  city,
  zone,
  property_type,
  country,
  currency,
  percentile_cont(0.5) within group (order by price_per_sqm_median) as price_per_sqm_median,
  sum(listing_volume)::integer as listing_volume,
  sum(sample_count)::integer as sample_count,
  avg(trend_pct) as trend_pct,
  max(period) as period,
  max(collected_at) as collected_at
from public.market_intel_aggregates
where price_per_sqm_median is not null
group by city, zone, property_type, country, currency;

-- Bucket brochures jusqu'à 50 Mo.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'listing-media';

-- RLS
alter table public.catalog_jobs enable row level security;
alter table public.import_batches enable row level security;
alter table public.import_rows enable row level security;
alter table public.listing_feeds enable row level security;
alter table public.feed_sync_runs enable row level security;
alter table public.market_intel_runs enable row level security;
alter table public.market_intel_events enable row level security;
alter table public.market_intel_aggregates enable row level security;
alter table public.market_intel_leads enable row level security;

revoke all on public.catalog_jobs from anon, authenticated;
revoke all on public.import_batches from anon, authenticated;
revoke all on public.import_rows from anon, authenticated;
revoke all on public.listing_feeds from anon, authenticated;
revoke all on public.feed_sync_runs from anon, authenticated;
revoke all on public.market_intel_runs from anon, authenticated;
revoke all on public.market_intel_events from anon, authenticated;
revoke all on public.market_intel_aggregates from anon, authenticated;
revoke all on public.market_intel_leads from anon, authenticated;
revoke all on public.market_intel_public from anon, authenticated;

grant select on public.catalog_jobs to authenticated;
grant select on public.import_batches to authenticated;
grant select on public.import_rows to authenticated;
grant select on public.listing_feeds to authenticated;
grant select on public.market_intel_public to anon, authenticated;

grant all on public.catalog_jobs to service_role;
grant all on public.import_batches to service_role;
grant all on public.import_rows to service_role;
grant all on public.listing_feeds to service_role;
grant all on public.feed_sync_runs to service_role;
grant all on public.market_intel_runs to service_role;
grant all on public.market_intel_events to service_role;
grant all on public.market_intel_aggregates to service_role;
grant all on public.market_intel_leads to service_role;
grant select on public.market_intel_public to service_role;

drop policy if exists "owner read catalog_jobs" on public.catalog_jobs;
create policy "owner read catalog_jobs"
  on public.catalog_jobs for select to authenticated
  using (owner_user_id = (auth.uid())::text);

drop policy if exists "owner read import_batches" on public.import_batches;
create policy "owner read import_batches"
  on public.import_batches for select to authenticated
  using (owner_user_id = (auth.uid())::text);

drop policy if exists "owner read import_rows" on public.import_rows;
create policy "owner read import_rows"
  on public.import_rows for select to authenticated
  using (
    exists (
      select 1 from public.import_batches b
      where b.id = import_rows.batch_id
        and b.owner_user_id = (auth.uid())::text
    )
  );

drop policy if exists "owner read listing_feeds" on public.listing_feeds;
create policy "owner read listing_feeds"
  on public.listing_feeds for select to authenticated
  using (owner_user_id = (auth.uid())::text);

drop policy if exists "service all catalog_jobs" on public.catalog_jobs;
create policy "service all catalog_jobs" on public.catalog_jobs for all to service_role using (true) with check (true);
drop policy if exists "service all import_batches" on public.import_batches;
create policy "service all import_batches" on public.import_batches for all to service_role using (true) with check (true);
drop policy if exists "service all import_rows" on public.import_rows;
create policy "service all import_rows" on public.import_rows for all to service_role using (true) with check (true);
drop policy if exists "service all listing_feeds" on public.listing_feeds;
create policy "service all listing_feeds" on public.listing_feeds for all to service_role using (true) with check (true);
drop policy if exists "service all feed_sync_runs" on public.feed_sync_runs;
create policy "service all feed_sync_runs" on public.feed_sync_runs for all to service_role using (true) with check (true);
drop policy if exists "service all market_intel_runs" on public.market_intel_runs;
create policy "service all market_intel_runs" on public.market_intel_runs for all to service_role using (true) with check (true);
drop policy if exists "service all market_intel_events" on public.market_intel_events;
create policy "service all market_intel_events" on public.market_intel_events for all to service_role using (true) with check (true);
drop policy if exists "service all market_intel_aggregates" on public.market_intel_aggregates;
create policy "service all market_intel_aggregates" on public.market_intel_aggregates for all to service_role using (true) with check (true);
drop policy if exists "service all market_intel_leads" on public.market_intel_leads;
create policy "service all market_intel_leads" on public.market_intel_leads for all to service_role using (true) with check (true);

-- Lecture propriétaire élargie aux programmes d'agence.
drop policy if exists "owner read developer_projects" on public.developer_projects;
create policy "owner read developer_projects"
  on public.developer_projects for select to authenticated
  using (
    is_tivela_admin()
    or developer_user_id = (auth.uid())::text
    or (
      agency_id is not null
      and agency_id in (select agency_id from public.user_profiles where user_id = (auth.uid())::text)
    )
  );
