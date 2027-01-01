-- 0035 — Progression du protocole diaspora / MRE.
-- Une ligne par compte acheteur. L'API workspace lit et écrit via service_role.
-- Additive, RLS actif. L'application dégrade si la table n'est pas encore créée.

create table if not exists public.diaspora_progress (
  user_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.diaspora_progress enable row level security;

drop policy if exists "user reads own diaspora progress" on public.diaspora_progress;
create policy "user reads own diaspora progress"
  on public.diaspora_progress for select
  to authenticated
  using (user_id = auth.uid()::text);

revoke all on table public.diaspora_progress from anon;
grant select on table public.diaspora_progress to authenticated;
grant select, insert, update on table public.diaspora_progress to service_role;
