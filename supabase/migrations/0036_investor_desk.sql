-- 0036 — Bureau investisseur : ticket, rendement, veille, mémos, alertes.
-- Une ligne par compte. Le payload est validé côté API.
-- Additive, RLS actif. L'application dégrade si la table n'est pas encore créée.

create table if not exists public.investor_desk (
  user_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.investor_desk enable row level security;

drop policy if exists "user reads own investor desk" on public.investor_desk;
create policy "user reads own investor desk"
  on public.investor_desk for select
  to authenticated
  using (user_id = auth.uid()::text);

revoke all on table public.investor_desk from anon;
grant select on table public.investor_desk to authenticated;
grant select, insert, update on table public.investor_desk to service_role;
