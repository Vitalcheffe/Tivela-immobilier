-- Tivela 0013 — opérations live : pipeline, notes, notifications, analytics first-party,
-- favoris, plans, abonnements, factures, santé des crons, Realtime.
-- À appliquer après 0012.

-- ---------------------------------------------------------------------------
-- Pipeline leads : nouveau, contacté, visite, offre, gagné, perdu
-- (qualified / closed restent acceptés pour les lignes déjà écrites)
-- ---------------------------------------------------------------------------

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
      and pg_get_constraintdef(c.oid) ilike '%status%'
      and pg_get_constraintdef(c.oid) not ilike '%lead_score%'
      and pg_get_constraintdef(c.oid) not ilike '%source%'
  loop
    execute format('alter table public.leads drop constraint if exists %I', rec.conname);
  end loop;
end $$;

alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads
  add constraint leads_status_check
  check (status in ('new', 'contacted', 'qualified', 'visit', 'offer', 'won', 'lost', 'closed'));

alter table public.leads add column if not exists lost_reason text;

-- Sources publiques : estimation vendeur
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
    'billing_upgrade', 'simulator', 'estimate'
  ));

-- ---------------------------------------------------------------------------
-- Notes et historique
-- ---------------------------------------------------------------------------

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  author_user_id text not null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists lead_notes_lead_idx on public.lead_notes(lead_id, created_at desc);

create table if not exists public.lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  actor_user_id text,
  kind text not null check (kind in ('created', 'status', 'note', 'assigned', 'sla')),
  from_status text,
  to_status text,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists lead_events_lead_idx on public.lead_events(lead_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Notifications in-app
-- ---------------------------------------------------------------------------

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  kind text not null,
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);
create index if not exists notifications_unread_idx on public.notifications(user_id) where read_at is null;

-- ---------------------------------------------------------------------------
-- Analytics first-party (pas de cookie tiers)
-- ---------------------------------------------------------------------------

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_name text not null check (event_name in (
    'listing_view', 'whatsapp_click', 'phone_click', 'estimate_submit', 'favorite', 'compare'
  )),
  listing_slug text,
  programme_slug text,
  path text,
  locale text,
  session_hash text,
  meta jsonb not null default '{}'::jsonb
);

create index if not exists analytics_events_created_idx on public.analytics_events(created_at desc);
create index if not exists analytics_events_listing_idx on public.analytics_events(listing_slug, event_name, created_at desc);
create index if not exists analytics_events_name_idx on public.analytics_events(event_name, created_at desc);

-- ---------------------------------------------------------------------------
-- Favoris
-- ---------------------------------------------------------------------------

create table if not exists public.listing_favorites (
  user_id text not null,
  listing_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_slug)
);

create index if not exists listing_favorites_slug_idx on public.listing_favorites(listing_slug);

-- ---------------------------------------------------------------------------
-- Plans, abonnements, factures
-- ---------------------------------------------------------------------------

create table if not exists public.billing_plans (
  id text primary key,
  name_fr text not null,
  name_en text not null,
  name_ar text not null,
  monthly_mad numeric,
  once_mad numeric,
  seats integer,
  listing_limit integer,
  programme_limit integer,
  featured_slots integer not null default 0,
  subscription boolean not null default true,
  audience text not null,
  active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.billing_plans (
  id, name_fr, name_en, name_ar, monthly_mad, once_mad, seats, listing_limit, programme_limit, featured_slots, subscription, audience, sort_order
) values
  ('free', 'Gratuit', 'Free', 'مجاني', 0, null, 1, 3, 1, 0, true, 'all', 10),
  ('agent_independant', 'Agent indépendant', 'Independent agent', 'وكيل مستقل', 490, null, 1, 12, 0, 0, true, 'agent', 20),
  ('agence_pro', 'Pro agence', 'Agency Pro', 'وكالة برو', 1490, null, 5, 40, 0, 1, true, 'agency', 30),
  ('premium', 'Premium', 'Premium', 'بريميوم', 3490, null, 15, 120, 2, 3, true, 'agency', 40),
  ('agence_elite', 'Premium', 'Premium', 'بريميوم', 3490, null, 15, 120, 2, 3, true, 'agency', 41),
  ('promoteur', 'Pack promoteur', 'Developer pack', 'باقة المطوّر', 9500, null, null, 0, 8, 2, true, 'developer', 50),
  ('pack_mise_en_scene', 'Mise en avant d’annonce', 'Listing boost', 'إبراز الإعلان', null, 2900, null, null, null, 1, false, 'seller', 60),
  ('lead_unlock', 'Déblocage lead', 'Lead unlock', 'فتح عميل', null, 890, null, null, null, 0, false, 'agent', 70)
on conflict (id) do update set
  name_fr = excluded.name_fr,
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  monthly_mad = excluded.monthly_mad,
  once_mad = excluded.once_mad,
  seats = excluded.seats,
  listing_limit = excluded.listing_limit,
  programme_limit = excluded.programme_limit,
  featured_slots = excluded.featured_slots,
  subscription = excluded.subscription,
  audience = excluded.audience,
  sort_order = excluded.sort_order;

create table if not exists public.billing_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  agency_id uuid references public.agencies(id) on delete set null,
  plan_id text not null references public.billing_plans(id),
  status text not null default 'inactive' check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled')),
  provider text check (provider in ('stripe', 'cmi', 'manual')),
  provider_ref text,
  interval text check (interval in ('monthly', 'annual', 'once')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists billing_subscriptions_user_idx on public.billing_subscriptions(user_id, status);

create table if not exists public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  subscription_id uuid references public.billing_subscriptions(id) on delete set null,
  plan_id text references public.billing_plans(id),
  amount_mad numeric not null,
  currency text not null default 'MAD',
  status text not null default 'draft' check (status in ('draft', 'open', 'paid', 'void', 'uncollectible')),
  provider text,
  provider_ref text,
  issued_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists billing_invoices_user_idx on public.billing_invoices(user_id, issued_at desc);

alter table public.properties add column if not exists featured_until timestamptz;
alter table public.user_profiles add column if not exists billing_plan_id text references public.billing_plans(id);

-- ---------------------------------------------------------------------------
-- Santé des crons
-- ---------------------------------------------------------------------------

create table if not exists public.cron_runs (
  id uuid primary key default gen_random_uuid(),
  job text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  detail jsonb not null default '{}'::jsonb
);

create index if not exists cron_runs_job_idx on public.cron_runs(job, started_at desc);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.lead_notes enable row level security;
alter table public.lead_events enable row level security;
alter table public.notifications enable row level security;
alter table public.analytics_events enable row level security;
alter table public.listing_favorites enable row level security;
alter table public.billing_plans enable row level security;
alter table public.billing_subscriptions enable row level security;
alter table public.billing_invoices enable row level security;
alter table public.cron_runs enable row level security;

drop policy if exists "assignee read lead notes" on public.lead_notes;
create policy "assignee read lead notes"
  on public.lead_notes for select to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.leads l
      where l.id = lead_id
        and (
          l.assigned_user_id = (select auth.uid())::text
          or (l.assigned_agency_id is not null and l.assigned_agency_id = tivela_agency_id())
        )
    )
  );

drop policy if exists "assignee read lead events" on public.lead_events;
create policy "assignee read lead events"
  on public.lead_events for select to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.leads l
      where l.id = lead_id
        and (
          l.assigned_user_id = (select auth.uid())::text
          or (l.assigned_agency_id is not null and l.assigned_agency_id = tivela_agency_id())
        )
    )
  );

drop policy if exists "own notifications" on public.notifications;
create policy "own notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid())::text);

drop policy if exists "own notifications update" on public.notifications;
create policy "own notifications update"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid())::text)
  with check (user_id = (select auth.uid())::text);

drop policy if exists "own favorites" on public.listing_favorites;
create policy "own favorites"
  on public.listing_favorites for select to authenticated
  using (user_id = (select auth.uid())::text);

drop policy if exists "public read plans" on public.billing_plans;
create policy "public read plans"
  on public.billing_plans for select to anon, authenticated
  using (active = true);

drop policy if exists "own subscriptions" on public.billing_subscriptions;
create policy "own subscriptions"
  on public.billing_subscriptions for select to authenticated
  using (user_id = (select auth.uid())::text);

drop policy if exists "own invoices" on public.billing_invoices;
create policy "own invoices"
  on public.billing_invoices for select to authenticated
  using (user_id = (select auth.uid())::text);

revoke all on table public.lead_notes from anon, authenticated;
revoke all on table public.lead_events from anon, authenticated;
revoke all on table public.notifications from anon, authenticated;
revoke all on table public.analytics_events from anon, authenticated;
revoke all on table public.listing_favorites from anon, authenticated;
revoke all on table public.billing_plans from anon, authenticated;
revoke all on table public.billing_subscriptions from anon, authenticated;
revoke all on table public.billing_invoices from anon, authenticated;
revoke all on table public.cron_runs from anon, authenticated;

grant select on table public.lead_notes to authenticated;
grant select on table public.lead_events to authenticated;
grant select, update on table public.notifications to authenticated;
grant select on table public.listing_favorites to authenticated;
grant select on table public.billing_plans to anon, authenticated;
grant select on table public.billing_subscriptions to authenticated;
grant select on table public.billing_invoices to authenticated;

grant select, insert, update, delete on table public.lead_notes to service_role;
grant select, insert, update, delete on table public.lead_events to service_role;
grant select, insert, update, delete on table public.notifications to service_role;
grant select, insert, update, delete on table public.analytics_events to service_role;
grant select, insert, update, delete on table public.listing_favorites to service_role;
grant select, insert, update, delete on table public.billing_plans to service_role;
grant select, insert, update, delete on table public.billing_subscriptions to service_role;
grant select, insert, update, delete on table public.billing_invoices to service_role;
grant select, insert, update, delete on table public.cron_runs to service_role;

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

alter table public.leads replica identity full;
alter table public.notifications replica identity full;
alter table public.properties replica identity full;
alter table public.developer_projects replica identity full;
alter table public.user_profiles replica identity full;
alter table public.lead_notes replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.leads;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.properties;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.developer_projects;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.user_profiles;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.lead_notes;
exception when duplicate_object then null;
end $$;
