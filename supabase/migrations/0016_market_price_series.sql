-- Tivela 0016 — séries de prix au m² (annonces publiées + instantanés mensuels).
-- Agent A. Idempotent. Lecture publique des agrégats ; écriture service_role.

create or replace view public.listing_price_public
with (security_invoker = true) as
select
  city,
  neighborhood_slug as zone,
  case
    when listing_intent in ('sale', 'rent', 'off_plan') then listing_intent
    when status = 'off_plan' or category = 'off_plan' then 'off_plan'
    else 'sale'
  end as intent,
  category as property_type,
  currency,
  percentile_cont(0.5) within group (
    order by (
      base_price / greatest(
        1,
        (coalesce(surface_min, surface_max) + coalesce(surface_max, surface_min)) / 2.0
      )
    )
  ) as price_per_sqm_median,
  count(*)::integer as sample_count,
  min(coalesce(published_at, created_at)) as first_published_at,
  max(coalesce(published_at, created_at)) as last_published_at
from public.properties
where coalesce(is_demo, false) = false
  and listing_state = 'published'
  and base_price > 0
  and coalesce(surface_max, surface_min, 0) > 0
group by
  city,
  neighborhood_slug,
  case
    when listing_intent in ('sale', 'rent', 'off_plan') then listing_intent
    when status = 'off_plan' or category = 'off_plan' then 'off_plan'
    else 'sale'
  end,
  category,
  currency;

create table if not exists public.market_price_snapshots (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  country text not null check (country in ('MA', 'AE')),
  city text not null,
  zone text,
  intent text not null check (intent in ('sale', 'rent', 'off_plan', 'all')),
  property_type text not null default 'all',
  currency text not null check (currency in ('MAD', 'AED')),
  price_per_sqm_median numeric,
  sample_count integer not null default 0,
  source text not null,
  collected_at timestamptz not null default now()
);

create unique index if not exists market_price_snapshots_uidx
  on public.market_price_snapshots (
    period,
    city,
    coalesce(zone, ''),
    intent,
    property_type,
    source
  );

create index if not exists market_price_snapshots_lookup_idx
  on public.market_price_snapshots (city, zone, intent, period desc);

alter table public.market_price_snapshots enable row level security;

revoke all on public.listing_price_public from anon, authenticated;
revoke all on public.market_price_snapshots from anon, authenticated;

grant select on public.listing_price_public to anon, authenticated, service_role;
grant select on public.market_price_snapshots to anon, authenticated;
grant all on public.market_price_snapshots to service_role;

drop policy if exists "public read market_price_snapshots" on public.market_price_snapshots;
create policy "public read market_price_snapshots"
  on public.market_price_snapshots for select to anon, authenticated
  using (true);

drop policy if exists "service all market_price_snapshots" on public.market_price_snapshots;
create policy "service all market_price_snapshots"
  on public.market_price_snapshots for all to service_role
  using (true) with check (true);
