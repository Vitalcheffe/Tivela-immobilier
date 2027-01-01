-- Tivela 0037 — champs catalogue programme / lot / promoteur.
-- Additif. Idempotent. RLS activé. Ne pas appliquer en production depuis l’agent.

alter table public.developer_projects add column if not exists faq jsonb not null default '[]';
alter table public.developer_projects add column if not exists escrow_account text;
alter table public.developer_projects add column if not exists rera_permit text;
alter table public.developer_projects add column if not exists oqood_ref text;
alter table public.developer_projects add column if not exists title_reference text;
alter table public.developer_projects add column if not exists building_permit text;
alter table public.developer_projects add column if not exists handover_date date;
alter table public.developer_projects add column if not exists developer_slug text;

create index if not exists developer_projects_developer_slug_idx
  on public.developer_projects (developer_slug)
  where developer_slug is not null;

alter table public.programme_lots add column if not exists stack text;
alter table public.programme_lots add column if not exists view_label text;
alter table public.programme_lots add column if not exists bathrooms integer;
alter table public.programme_lots add column if not exists unit_type_id text;

create table if not exists public.programme_plan_hotspots (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references public.programme_plan_sheets(id) on delete cascade,
  kind text not null check (kind in ('building', 'phase', 'amenity')),
  label_fr text not null default '',
  label_en text not null default '',
  label_ar text not null default '',
  polygon jsonb not null default '[]',
  target_sheet_id uuid references public.programme_plan_sheets(id) on delete set null,
  target_floor_label text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists programme_plan_hotspots_sheet_idx
  on public.programme_plan_hotspots (sheet_id, sort_order);

drop trigger if exists programme_plan_hotspots_updated_at on public.programme_plan_hotspots;
create trigger programme_plan_hotspots_updated_at
  before update on public.programme_plan_hotspots
  for each row execute function set_updated_at();

alter table public.programme_plan_hotspots enable row level security;

drop policy if exists "public read published plan hotspots" on public.programme_plan_hotspots;
create policy "public read published plan hotspots"
  on public.programme_plan_hotspots for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.programme_plan_sheets s
      join public.developer_projects p on p.id = s.project_id
      where s.id = sheet_id
        and p.is_demo = false
        and p.publication_state = 'published'
        and p.status in ('launching', 'selling', 'sold_out', 'delivered')
    )
  );

drop policy if exists "owner read plan hotspots" on public.programme_plan_hotspots;
create policy "owner read plan hotspots"
  on public.programme_plan_hotspots for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1
      from public.programme_plan_sheets s
      join public.developer_projects p on p.id = s.project_id
      where s.id = sheet_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all plan hotspots" on public.programme_plan_hotspots;
create policy "service all plan hotspots"
  on public.programme_plan_hotspots for all
  to service_role
  using (true) with check (true);

alter table public.programme_documents drop constraint if exists programme_documents_kind_check;
alter table public.programme_documents
  add constraint programme_documents_kind_check
  check (kind in ('brochure', 'plans', 'contract', 'permit', 'other'));

alter table public.developers add column if not exists description_fr text;
alter table public.developers add column if not exists description_en text;
alter table public.developers add column if not exists description_ar text;
alter table public.developers add column if not exists website text;
alter table public.developers add column if not exists logo_url text;
alter table public.developers add column if not exists track_record jsonb not null default '[]';

alter table public.developers enable row level security;

drop policy if exists "public read developers" on public.developers;
create policy "public read developers"
  on public.developers for select
  to anon, authenticated
  using (is_demo = false);

drop policy if exists "service all developers" on public.developers;
create policy "service all developers"
  on public.developers for all
  to service_role
  using (true) with check (true);
