-- Tivela 0027 — relecture des textes d'annonce et envois de recommandations.
-- Agent C. Idempotent.

create table if not exists public.listing_copy_drafts (
  id uuid primary key default gen_random_uuid(),
  property_id text not null,
  locale text not null check (locale in ('fr', 'en', 'ar')),
  title text not null,
  description text not null,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'approved', 'rejected')),
  engine text not null default 'llm',
  created_by text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists listing_copy_drafts_property_idx
  on public.listing_copy_drafts(property_id, created_at desc);

create table if not exists public.recommendation_sends (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  email text not null,
  listing_slugs text[] not null default '{}',
  sent_at timestamptz not null default now()
);

create index if not exists recommendation_sends_user_idx
  on public.recommendation_sends(user_id, sent_at desc);

create table if not exists public.visitor_signals (
  session_key text primary key,
  favorite_slugs text[] not null default '{}',
  viewed_slugs text[] not null default '{}',
  last_query text,
  city text,
  updated_at timestamptz not null default now()
);

alter table public.listing_copy_drafts enable row level security;
alter table public.recommendation_sends enable row level security;
alter table public.visitor_signals enable row level security;

revoke all on table public.listing_copy_drafts from anon, authenticated;
revoke all on table public.recommendation_sends from anon, authenticated;
revoke all on table public.visitor_signals from anon, authenticated;
grant select, insert, update, delete on table public.listing_copy_drafts to service_role;
grant select, insert, update, delete on table public.recommendation_sends to service_role;
grant select, insert, update, delete on table public.visitor_signals to service_role;

drop policy if exists "service all listing_copy_drafts" on public.listing_copy_drafts;
create policy "service all listing_copy_drafts"
  on public.listing_copy_drafts for all to service_role using (true) with check (true);

drop policy if exists "service all recommendation_sends" on public.recommendation_sends;
create policy "service all recommendation_sends"
  on public.recommendation_sends for all to service_role using (true) with check (true);

drop policy if exists "service all visitor_signals" on public.visitor_signals;
create policy "service all visitor_signals"
  on public.visitor_signals for all to service_role using (true) with check (true);
