-- Tivela 0020 — plans de masse / étage interactifs et lots géolocalisés sur le plan.
-- Agent B. Idempotent. Réutilise developer_projects.units ; ne duplique pas le catalogue.

alter table public.developer_projects add column if not exists floor_plans jsonb not null default '[]';
alter table public.developer_projects add column if not exists progress_pct integer;
alter table public.developer_projects add column if not exists brochure_url text;
alter table public.developer_projects add column if not exists hero_video_url text;
alter table public.developer_projects add column if not exists hero_video_poster text;

create table if not exists public.programme_plan_sheets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  kind text not null check (kind in ('masterplan', 'floor')),
  floor_label text,
  image_url text not null,
  image_width integer,
  image_height integer,
  label_fr text not null default '',
  label_en text not null default '',
  label_ar text not null default '',
  sort_order integer not null default 0,
  source text not null default 'upload' check (source in ('upload', 'pdf', 'manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists programme_plan_sheets_project_idx
  on public.programme_plan_sheets (project_id, sort_order, created_at);

create table if not exists public.programme_lots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  code text not null,
  status text not null default 'disponible' check (status in ('disponible', 'optionne', 'reserve', 'vendu')),
  surface numeric,
  price numeric,
  currency text,
  bedrooms integer,
  orientation text,
  floor_label text,
  plan_image_url text,
  typology text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, code)
);

create index if not exists programme_lots_project_idx on public.programme_lots (project_id, status);

create table if not exists public.programme_plan_zones (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references public.programme_plan_sheets(id) on delete cascade,
  lot_id uuid not null references public.programme_lots(id) on delete cascade,
  polygon jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (sheet_id, lot_id)
);

create index if not exists programme_plan_zones_sheet_idx on public.programme_plan_zones (sheet_id);
create index if not exists programme_plan_zones_lot_idx on public.programme_plan_zones (lot_id);

drop trigger if exists programme_plan_sheets_updated_at on public.programme_plan_sheets;
create trigger programme_plan_sheets_updated_at
  before update on public.programme_plan_sheets
  for each row execute function set_updated_at();

drop trigger if exists programme_lots_updated_at on public.programme_lots;
create trigger programme_lots_updated_at
  before update on public.programme_lots
  for each row execute function set_updated_at();

drop trigger if exists programme_plan_zones_updated_at on public.programme_plan_zones;
create trigger programme_plan_zones_updated_at
  before update on public.programme_plan_zones
  for each row execute function set_updated_at();

alter table public.programme_plan_sheets enable row level security;
alter table public.programme_lots enable row level security;
alter table public.programme_plan_zones enable row level security;

drop policy if exists "public read published plan sheets" on public.programme_plan_sheets;
create policy "public read published plan sheets"
  on public.programme_plan_sheets for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.developer_projects p
      where p.id = project_id
        and p.is_demo = false
        and p.publication_state = 'published'
        and p.status in ('launching', 'selling', 'sold_out', 'delivered')
    )
  );

drop policy if exists "owner read plan sheets" on public.programme_plan_sheets;
create policy "owner read plan sheets"
  on public.programme_plan_sheets for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all plan sheets" on public.programme_plan_sheets;
create policy "service all plan sheets"
  on public.programme_plan_sheets for all
  to service_role
  using (true) with check (true);

drop policy if exists "public read published lots" on public.programme_lots;
create policy "public read published lots"
  on public.programme_lots for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.developer_projects p
      where p.id = project_id
        and p.is_demo = false
        and p.publication_state = 'published'
        and p.status in ('launching', 'selling', 'sold_out', 'delivered')
    )
  );

drop policy if exists "owner read lots" on public.programme_lots;
create policy "owner read lots"
  on public.programme_lots for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all lots" on public.programme_lots;
create policy "service all lots"
  on public.programme_lots for all
  to service_role
  using (true) with check (true);

drop policy if exists "public read published plan zones" on public.programme_plan_zones;
create policy "public read published plan zones"
  on public.programme_plan_zones for select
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

drop policy if exists "owner read plan zones" on public.programme_plan_zones;
create policy "owner read plan zones"
  on public.programme_plan_zones for select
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

drop policy if exists "service all plan zones" on public.programme_plan_zones;
create policy "service all plan zones"
  on public.programme_plan_zones for all
  to service_role
  using (true) with check (true);

do $$
begin
  alter publication supabase_realtime add table public.programme_lots;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
