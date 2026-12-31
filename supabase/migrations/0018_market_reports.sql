-- Tivela 0018 — rapports marché mensuels et abonnés e-mail.
-- Agent A. Idempotent. Rapports publiés lisibles ; abonnés hors API publique.

create table if not exists public.market_reports (
  id uuid primary key default gen_random_uuid(),
  period text not null unique,
  status text not null default 'published' check (status in ('draft', 'published')),
  payload jsonb not null default '{}',
  generated_at timestamptz not null default now(),
  emailed_at timestamptz
);

create index if not exists market_reports_generated_idx
  on public.market_reports (generated_at desc);

create table if not exists public.market_report_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  locale text not null default 'fr' check (locale in ('fr', 'en', 'ar')),
  confirmed boolean not null default true,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (email)
);

create index if not exists market_report_subscribers_active_idx
  on public.market_report_subscribers (created_at desc)
  where unsubscribed_at is null;

alter table public.market_reports enable row level security;
alter table public.market_report_subscribers enable row level security;

revoke all on public.market_reports from anon, authenticated;
revoke all on public.market_report_subscribers from anon, authenticated;

grant select on public.market_reports to anon, authenticated;
grant all on public.market_reports to service_role;
grant all on public.market_report_subscribers to service_role;

drop policy if exists "public read published market_reports" on public.market_reports;
create policy "public read published market_reports"
  on public.market_reports for select to anon, authenticated
  using (status = 'published');

drop policy if exists "service all market_reports" on public.market_reports;
create policy "service all market_reports"
  on public.market_reports for all to service_role
  using (true) with check (true);

drop policy if exists "service all market_report_subscribers" on public.market_report_subscribers;
create policy "service all market_report_subscribers"
  on public.market_report_subscribers for all to service_role
  using (true) with check (true);
