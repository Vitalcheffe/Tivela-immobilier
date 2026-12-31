-- 0032 — Progression d'onboarding par compte.
-- Une ligne par utilisateur : rôle au moment de l'inscription et étapes
-- accomplies (clés stables définies dans src/lib/onboarding.ts).
-- L'API workspace (/api/workspace/onboarding) lit et écrit via service_role ;
-- les policies ci-dessous permettent à un utilisateur de relire sa propre
-- progression directement si un jour le client Supabase en a besoin.

create table if not exists public.onboarding_progress (
  user_id text primary key,
  role text not null,
  completed jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.onboarding_progress enable row level security;

drop policy if exists "user reads own onboarding" on public.onboarding_progress;
create policy "user reads own onboarding"
  on public.onboarding_progress for select
  to authenticated
  using (user_id = auth.uid()::text);

revoke all on table public.onboarding_progress from anon;
grant select on table public.onboarding_progress to authenticated;
grant select, insert, update on table public.onboarding_progress to service_role;
