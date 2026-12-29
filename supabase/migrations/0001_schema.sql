-- ═══════════════════════════════════════════════════════════════════════
-- TIVELA IMMOBILIER — Schéma principal (PostgreSQL 15+, Supabase)
-- Tables : developers, neighborhoods, properties, trojan_demos,
--          leads, ai_conversations, market_snapshots
-- ═══════════════════════════════════════════════════════════════════════

create extension if not exists "vector";

-- ———————————————————————— Promoteurs ————————————————————————
create table if not exists developers (
  id text primary key,
  slug text unique not null,
  name text not null,
  city text not null,
  country text not null check (country in ('MA', 'AE')),
  description text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ———————————————————————— Quartiers ————————————————————————
create table if not exists neighborhoods (
  id text primary key,
  slug text unique not null,
  city text not null,
  city_label_fr text not null,
  city_label_en text not null,
  city_label_ar text not null,
  country text not null check (country in ('MA', 'AE')),
  name_fr text not null,
  name_en text not null,
  name_ar text not null,
  avg_price numeric not null,
  price_unit text not null check (price_unit in ('mad_sqm', 'aed_sqft')),
  avg_yield numeric not null,
  highlights_fr text[] not null default '{}',
  highlights_en text[] not null default '{}',
  highlights_ar text[] not null default '{}',
  description_fr text not null,
  description_en text not null,
  description_ar text not null,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);

-- ———————————————————————— Programmes & biens ————————————————————————
create table if not exists properties (
  id text primary key,
  slug text unique not null,
  developer_id text references developers(id) on delete set null,
  category text not null check (category in ('off_plan', 'villa', 'penthouse', 'terrain')),
  status text not null check (status in ('off_plan', 'under_construction', 'ready', 'exception')),
  title_fr text not null,
  title_en text not null,
  title_ar text not null,
  description_fr text not null,
  description_en text not null,
  description_ar text not null,
  city text not null,
  neighborhood_slug text references neighborhoods(slug) on delete set null,
  base_price numeric not null check (base_price >= 0),
  currency text not null check (currency in ('MAD', 'AED', 'EUR', 'USD')),
  surface_min integer not null check (surface_min > 0),
  surface_max integer not null check (surface_max >= surface_min),
  bedrooms_min integer,
  bedrooms_max integer,
  delivery text not null,
  estimated_yield numeric not null check (estimated_yield >= 0 and estimated_yield <= 15),
  payment_plan jsonb not null default '[]',
  gallery jsonb not null default '[]',
  tags_fr text[] not null default '{}',
  tags_en text[] not null default '{}',
  tags_ar text[] not null default '{}',
  lat double precision,
  lng double precision,
  featured boolean not null default false,
  is_demo boolean not null default true,
  embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_city_idx on properties(city);
create index if not exists properties_category_idx on properties(category);
create index if not exists properties_featured_idx on properties(featured desc);
create index if not exists properties_embedding_idx on properties using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- ———————————————————————— Pages « Cheval de Troie » ————————————————————————
create table if not exists trojan_demos (
  id text primary key,
  slug text unique not null,
  token text not null,
  developer_name text not null,
  developer_role text not null,
  project_name text not null,
  accent_color text not null default '#B89B5E',
  property_slug text references properties(slug) on delete cascade,
  headline_fr text not null,
  headline_en text not null,
  headline_ar text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ———————————————————————— Leads (CRM) ————————————————————————
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text,
  phone text,
  email text,
  budget numeric,
  currency text check (currency in ('MAD', 'AED', 'EUR', 'USD') or currency is null),
  profile text check (profile in ('resident', 'mre', 'gulf', 'europe', 'investor') or profile is null),
  interest text,
  interest_property text references properties(slug) on delete set null,
  source text not null check (source in ('web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure')),
  language text not null default 'fr',
  lead_score integer not null default 0 check (lead_score >= 0 and lead_score <= 100),
  status text not null default 'new' check (status in ('new', 'qualified', 'visit', 'closed')),
  notes text
);

create index if not exists leads_score_idx on leads(lead_score desc);
create index if not exists leads_status_idx on leads(status);
create index if not exists leads_created_idx on leads(created_at desc);

-- ———————————————————————— Conversations IA ————————————————————————
create table if not exists ai_conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  channel text not null check (channel in ('web', 'whatsapp')),
  language text not null default 'fr',
  lead_phone text,
  messages jsonb not null default '[]',
  lead_id uuid references leads(id) on delete set null
);

create index if not exists ai_conv_created_idx on ai_conversations(created_at desc);

-- ———————————————————————— Baromètre marché ————————————————————————
create table if not exists market_snapshots (
  id text primary key,
  city text not null,
  country text not null check (country in ('MA', 'AE')),
  indicator_fr text not null,
  indicator_en text not null,
  indicator_ar text not null,
  value numeric not null,
  unit text not null,
  period text not null,
  source text not null,
  created_at timestamptz not null default now()
);

-- ———————————————————————— Horodatage automatique ————————————————————————
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger properties_updated_at
  before update on properties
  for each row execute function set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════
-- RLS — Public en lecture (site), écriture réservée au service role
-- ═══════════════════════════════════════════════════════════════════════

alter table developers enable row level security;
alter table neighborhoods enable row level security;
alter table properties enable row level security;
alter table market_snapshots enable row level security;
alter table trojan_demos enable row level security;
alter table leads enable row level security;
alter table ai_conversations enable row level security;

-- Lecture publique du catalogue (le site fonctionne en anon)
create policy "public read developers" on developers for select using (true);
create policy "public read neighborhoods" on neighborhoods for select using (true);
create policy "public read properties" on properties for select using (true);
create policy "public read market_snapshots" on market_snapshots for select using (true);

-- Leads & conversations : écriture anonyme contrôlée (API serveur utilise la clé service),
-- lecture strictement interdite au rôle anon/public.
create policy "anon insert leads" on leads for insert to anon, authenticated with check (true);
create policy "anon insert conversations" on ai_conversations for insert to anon, authenticated with check (true);
create policy "anon read own conversations" on ai_conversations for select to anon, authenticated using (false);

-- Trojan demos : aucune lecture anonyme (tokens) — la route preview utilise la clé service.
create policy "service all trojan_demos" on trojan_demos for all to service_role using (true) with check (true);
create policy "service all leads" on leads for all to service_role using (true) with check (true);
create policy "service all conversations" on ai_conversations for all to service_role using (true) with check (true);
create policy "service all properties" on properties for all to service_role using (true) with check (true);

-- Storage : bucket privé `tivela-media` à créer manuellement :
-- insert into storage.buckets (id, name, public) values ('tivela-media', 'tivela-media', false);
