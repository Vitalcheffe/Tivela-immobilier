-- ═══════════════════════════════════════════════════════════════════════
-- TIVELA — RLS durcie + colonnes catalogue (bathrooms, listing_intent)
-- À exécuter après 0001_schema.sql
-- ═══════════════════════════════════════════════════════════════════════

alter table properties add column if not exists bathrooms_min integer;
alter table properties add column if not exists bathrooms_max integer;
alter table properties add column if not exists listing_intent text
  check (listing_intent is null or listing_intent in ('sale', 'rent', 'off_plan'));

-- Table des opérateurs admin (auth.users). Un utilisateur authentifié n'est admin
-- que s'il figure ici. Le dashboard applicatif utilise aussi ADMIN_PASSWORD côté serveur.
create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table admin_users enable row level security;

create or replace function is_tivela_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from admin_users where user_id = auth.uid()
  );
$$;

-- Lecture catalogue : inchangée (anon)
-- Leads : insertion publique contrainte, lecture/écriture réservées admin + service role

drop policy if exists "anon insert leads" on leads;
drop policy if exists "anon insert conversations" on ai_conversations;
drop policy if exists "anon read own conversations" on ai_conversations;

create policy "public insert leads"
  on leads for insert
  to anon, authenticated
  with check (
    source in ('web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure')
    and lead_score >= 0 and lead_score <= 100
    and status = 'new'
  );

create policy "public insert conversations"
  on ai_conversations for insert
  to anon, authenticated
  with check (channel in ('web', 'whatsapp'));

create policy "admin read leads"
  on leads for select
  to authenticated
  using (is_tivela_admin());

create policy "admin update leads"
  on leads for update
  to authenticated
  using (is_tivela_admin())
  with check (is_tivela_admin());

create policy "admin read conversations"
  on ai_conversations for select
  to authenticated
  using (is_tivela_admin());

create policy "admin read trojan_demos"
  on trojan_demos for select
  to authenticated
  using (is_tivela_admin());

-- Aucune lecture anon des leads / conversations / tokens preview.
-- Le serveur Next.js utilise SUPABASE_SERVICE_ROLE_KEY après authentification admin.
