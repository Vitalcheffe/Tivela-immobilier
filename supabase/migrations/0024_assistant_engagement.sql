-- Tivela 0024 — assistant IA, journal, qualification des leads.
-- Agent C. Idempotent. À appliquer après 0015 (et après 0016-0023 si déjà présentes).

alter table public.leads add column if not exists score_band text;
alter table public.leads add column if not exists score_reason text;
alter table public.leads add column if not exists suggested_reply text;
alter table public.leads add column if not exists financing text;
alter table public.leads add column if not exists timeline text;
alter table public.leads add column if not exists qualification jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'leads_score_band_check'
      and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_score_band_check
      check (score_band is null or score_band in ('hot', 'warm', 'cold'));
  end if;
end $$;

do $$
declare
  rec record;
begin
  for rec in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'leads'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%source%'
  loop
    execute format('alter table public.leads drop constraint if exists %I', rec.conname);
  end loop;
end $$;

alter table public.leads drop constraint if exists leads_source_check;
alter table public.leads
  add constraint leads_source_check
  check (source in (
    'web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure',
    'billing_upgrade', 'simulator', 'estimate', 'assistant'
  ));

alter table public.ai_conversations add column if not exists session_key text;
alter table public.ai_conversations add column if not exists locale text;
alter table public.ai_conversations add column if not exists qualification jsonb not null default '{}'::jsonb;
alter table public.ai_conversations add column if not exists updated_at timestamptz not null default now();

create index if not exists ai_conv_session_idx on public.ai_conversations(session_key);

create table if not exists public.assistant_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  channel text not null check (channel in ('web', 'whatsapp')),
  session_key text,
  locale text,
  event text not null,
  detail jsonb not null default '{}'::jsonb
);

create index if not exists assistant_logs_created_idx on public.assistant_logs(created_at desc);
create index if not exists assistant_logs_session_idx on public.assistant_logs(session_key, created_at desc);

alter table public.assistant_logs enable row level security;

revoke all on table public.assistant_logs from anon, authenticated;
grant select, insert, update, delete on table public.assistant_logs to service_role;

drop policy if exists "service all assistant_logs" on public.assistant_logs;
create policy "service all assistant_logs"
  on public.assistant_logs for all
  to service_role
  using (true)
  with check (true);
