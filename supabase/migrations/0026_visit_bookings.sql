-- Tivela 0026 — créneaux agent et rendez-vous de visite.
-- Agent C. Idempotent.

create table if not exists public.agent_availability (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'Africa/Casablanca',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index if not exists agent_availability_user_idx
  on public.agent_availability(user_id, starts_at)
  where active = true;

create table if not exists public.visit_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lead_id uuid references public.leads(id) on delete set null,
  listing_slug text,
  programme_slug text,
  agent_user_id text,
  agency_id uuid,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'Africa/Casablanca',
  visitor_name text,
  visitor_email text,
  visitor_phone text,
  locale text not null default 'fr',
  status text not null default 'confirmed'
    check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  ics_uid text not null,
  reminder_sent_at timestamptz,
  confirmation_sent_at timestamptz,
  check (ends_at > starts_at)
);

create unique index if not exists visit_bookings_ics_uid_idx on public.visit_bookings(ics_uid);
create index if not exists visit_bookings_agent_idx on public.visit_bookings(agent_user_id, starts_at);
create index if not exists visit_bookings_reminder_idx
  on public.visit_bookings(starts_at)
  where reminder_sent_at is null and status = 'confirmed';

alter table public.agent_availability enable row level security;
alter table public.visit_bookings enable row level security;

revoke all on table public.agent_availability from anon, authenticated;
revoke all on table public.visit_bookings from anon, authenticated;
grant select, insert, update, delete on table public.agent_availability to service_role;
grant select, insert, update, delete on table public.visit_bookings to service_role;

drop policy if exists "agent reads own availability" on public.agent_availability;
create policy "agent reads own availability"
  on public.agent_availability for select
  to authenticated
  using (user_id = auth.uid()::text);

grant select on table public.agent_availability to authenticated;

drop policy if exists "service all agent_availability" on public.agent_availability;
create policy "service all agent_availability"
  on public.agent_availability for all to service_role using (true) with check (true);

drop policy if exists "service all visit_bookings" on public.visit_bookings;
create policy "service all visit_bookings"
  on public.visit_bookings for all to service_role using (true) with check (true);
