-- Tivela 0012 — routage des leads, SLA, recherches sauvegardées.
-- À appliquer après 0011. Ne pas appliquer automatiquement.

alter table public.leads
  add column if not exists first_touched_at timestamptz;
alter table public.leads
  add column if not exists sla_reminded_at timestamptz;
alter table public.leads
  add column if not exists routed_at timestamptz;

create index if not exists leads_sla_idx on public.leads(status, created_at)
  where sla_reminded_at is null;

create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  email text,
  city text,
  category text,
  max_price numeric,
  currency text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists saved_searches_user_idx on public.saved_searches(user_id);
create index if not exists saved_searches_active_idx on public.saved_searches(active) where active = true;

alter table public.saved_searches enable row level security;

drop policy if exists "buyer reads own saved searches" on public.saved_searches;
create policy "buyer reads own saved searches"
  on public.saved_searches for select
  to authenticated
  using (user_id = auth.uid()::text);

revoke all on table public.saved_searches from anon;
grant select on table public.saved_searches to authenticated;
grant select, insert, update, delete on table public.saved_searches to service_role;
