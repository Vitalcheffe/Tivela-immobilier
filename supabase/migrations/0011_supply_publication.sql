-- Tivela 0011 — offre self-serve, médias, workflow de publication.
-- À appliquer après 0010. Ne pas appliquer automatiquement.
-- Les lignes catalogue déjà publiques restent publiées.

alter table public.properties
  add column if not exists owner_user_id text;
alter table public.properties
  add column if not exists agency_id uuid references public.agencies(id) on delete set null;
alter table public.properties
  add column if not exists listing_state text not null default 'published';
alter table public.properties
  add column if not exists rejection_reason text;
alter table public.properties
  add column if not exists submitted_at timestamptz;
alter table public.properties
  add column if not exists published_at timestamptz;
alter table public.properties
  add column if not exists view_count integer not null default 0;

alter table public.properties drop constraint if exists properties_listing_state_check;
alter table public.properties
  add constraint properties_listing_state_check
  check (listing_state in ('draft', 'submitted', 'published', 'rejected'));

update public.properties
set listing_state = 'published',
    published_at = coalesce(published_at, created_at)
where is_demo = false
  and listing_state = 'published'
  and published_at is null;

create index if not exists properties_owner_idx on public.properties(owner_user_id);
create index if not exists properties_agency_idx on public.properties(agency_id);
create index if not exists properties_listing_state_idx on public.properties(listing_state);

alter table public.developer_projects
  add column if not exists publication_state text not null default 'published';
alter table public.developer_projects
  add column if not exists rejection_reason text;
alter table public.developer_projects
  add column if not exists payment_plan jsonb not null default '[]';
alter table public.developer_projects
  add column if not exists milestones jsonb not null default '[]';
alter table public.developer_projects
  add column if not exists units jsonb not null default '[]';
alter table public.developer_projects
  add column if not exists gallery jsonb not null default '[]';
alter table public.developer_projects
  add column if not exists brochure_path text;
alter table public.developer_projects
  add column if not exists submitted_at timestamptz;
alter table public.developer_projects
  add column if not exists published_at timestamptz;
alter table public.developer_projects
  add column if not exists view_count integer not null default 0;

alter table public.developer_projects drop constraint if exists developer_projects_publication_state_check;
alter table public.developer_projects
  add constraint developer_projects_publication_state_check
  check (publication_state in ('draft', 'submitted', 'published', 'rejected'));

create index if not exists developer_projects_publication_idx on public.developer_projects(publication_state);

drop policy if exists "public read properties" on public.properties;
create policy "public read properties"
  on public.properties for select
  to anon, authenticated
  using (is_demo = false and listing_state = 'published');

drop policy if exists "public read published developer_projects" on public.developer_projects;
drop policy if exists "public read developer projects" on public.developer_projects;
create policy "public read published developer_projects"
  on public.developer_projects for select
  to anon, authenticated
  using (
    is_demo = false
    and publication_state = 'published'
    and status in ('launching', 'selling', 'sold_out', 'delivered')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-media',
  'listing-media',
  true,
  12582912,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read listing media" on storage.objects;
create policy "public read listing media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'listing-media');
