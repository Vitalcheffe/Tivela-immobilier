-- Multi-role marketplace entities. Public visitors never read these tables.
-- Writes go through the service role after application checks.

create table if not exists seller_mandates (
  id uuid primary key default gen_random_uuid(),
  owner_ref text not null,
  city text not null,
  property_type text not null,
  target_price numeric not null,
  status text not null default 'open' check (status in ('open', 'matched', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists agent_pitches (
  id uuid primary key default gen_random_uuid(),
  mandate_id uuid not null references seller_mandates(id) on delete cascade,
  agent_ref text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

alter table seller_mandates enable row level security;
alter table agent_pitches enable row level security;

-- No anon policies: mandates and pitches stay server-side.
