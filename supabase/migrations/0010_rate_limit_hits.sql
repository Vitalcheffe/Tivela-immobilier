-- Compteur de limitation durable, écrit uniquement par le service role.
-- À appliquer après 0009. Tant que cette table est absente, l'app retombe
-- sur le compteur mémoire du process.

create table if not exists public.rate_limit_hits (
  id bigint generated always as identity primary key,
  bucket text not null,
  hit_at timestamptz not null default now()
);

create index if not exists rate_limit_hits_bucket_hit_at_idx
  on public.rate_limit_hits (bucket, hit_at desc);

alter table public.rate_limit_hits enable row level security;

revoke all on table public.rate_limit_hits from anon, authenticated;
grant select, insert, delete on table public.rate_limit_hits to service_role;
grant usage, select on sequence public.rate_limit_hits_id_seq to service_role;
