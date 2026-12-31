-- Tivela 0021 — visites 3D/360, vidéos drone, galeries programme, mini-site brandé.
-- Agent B. Idempotent. Étend le bucket listing-media sans retirer les MIME déjà autorisés.

alter table public.developer_projects add column if not exists brand_accent text;
alter table public.developer_projects add column if not exists brand_logo_url text;
alter table public.developer_projects add column if not exists minisite_enabled boolean not null default true;
alter table public.developer_projects add column if not exists minisite_headline_fr text;
alter table public.developer_projects add column if not exists minisite_headline_en text;
alter table public.developer_projects add column if not exists minisite_headline_ar text;

create table if not exists public.programme_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  kind text not null check (kind in ('gallery', 'drone_mp4', 'drone_hls', 'photo360', 'tour_iframe', 'poster')),
  url text not null,
  poster_url text,
  title_fr text not null default '',
  title_en text not null default '',
  title_ar text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists programme_media_project_idx
  on public.programme_media (project_id, kind, sort_order);

drop trigger if exists programme_media_updated_at on public.programme_media;
create trigger programme_media_updated_at
  before update on public.programme_media
  for each row execute function set_updated_at();

alter table public.programme_media enable row level security;

drop policy if exists "public read published programme media" on public.programme_media;
create policy "public read published programme media"
  on public.programme_media for select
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

drop policy if exists "owner read programme media" on public.programme_media;
create policy "owner read programme media"
  on public.programme_media for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all programme media" on public.programme_media;
create policy "service all programme media"
  on public.programme_media for all
  to service_role
  using (true) with check (true);

update storage.buckets
set
  file_size_limit = greatest(coalesce(file_size_limit, 0), 52428800),
  allowed_mime_types = (
    select array(
      select distinct mime
      from unnest(
        coalesce(allowed_mime_types, '{}'::text[])
        || array['video/mp4', 'video/webm', 'application/vnd.apple.mpegurl', 'application/x-mpegURL']
      ) as mime
    )
  )
where id = 'listing-media';
