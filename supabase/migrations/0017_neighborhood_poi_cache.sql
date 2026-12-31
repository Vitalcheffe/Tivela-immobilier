-- Tivela 0017 — cache POI quartier (écoles, transport, plage) via OpenStreetMap.
-- Agent A. Idempotent. Lecture publique ; écriture service_role.

create table if not exists public.neighborhood_poi_cache (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  zone text not null,
  lat double precision not null,
  lng double precision not null,
  items jsonb not null default '[]',
  source text not null default 'openstreetmap-overpass',
  fetched_at timestamptz not null default now(),
  unique (city, zone)
);

create index if not exists neighborhood_poi_cache_fetched_idx
  on public.neighborhood_poi_cache (fetched_at desc);

alter table public.neighborhood_poi_cache enable row level security;

revoke all on public.neighborhood_poi_cache from anon, authenticated;
grant select on public.neighborhood_poi_cache to anon, authenticated;
grant all on public.neighborhood_poi_cache to service_role;

drop policy if exists "public read neighborhood_poi_cache" on public.neighborhood_poi_cache;
create policy "public read neighborhood_poi_cache"
  on public.neighborhood_poi_cache for select to anon, authenticated
  using (true);

drop policy if exists "service all neighborhood_poi_cache" on public.neighborhood_poi_cache;
create policy "service all neighborhood_poi_cache"
  on public.neighborhood_poi_cache for all to service_role
  using (true) with check (true);
