-- Tivela 0040 — réglages du site et médias de l'accueil.
-- Additif. Idempotent. RLS : lecture publique, écriture service_role uniquement.
-- Permet de changer le film de l'accueil depuis /admin/content sans redéploiement.

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid,
  updated_at timestamptz not null default now()
);

comment on table public.site_settings is 'Réglages publics du site (clé → JSON), modifiés depuis l’admin.';

alter table public.site_settings enable row level security;

drop policy if exists "public read site settings" on public.site_settings;
create policy "public read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "service write site settings" on public.site_settings;
create policy "service write site settings"
  on public.site_settings for all
  to service_role
  using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  26214400,
  array['video/mp4', 'video/webm', 'image/avif', 'image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read site media" on storage.objects;
create policy "public read site media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-media');
