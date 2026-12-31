-- Tivela 0022 — suivi de chantier daté et veille acheteurs intéressés.
-- Agent B. Idempotent. Les jalons JSON existants restent sur developer_projects.milestones.

alter table public.developer_projects add column if not exists progress_pct integer;

create table if not exists public.programme_progress_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  dated_on date not null default (now() at time zone 'utc')::date,
  progress_pct integer not null check (progress_pct between 0 and 100),
  note_fr text,
  note_en text,
  note_ar text,
  photos jsonb not null default '[]',
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists programme_progress_updates_project_idx
  on public.programme_progress_updates (project_id, dated_on desc, created_at desc);

create table if not exists public.programme_watchers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  email text,
  phone text,
  user_id text,
  locale text not null default 'fr',
  source text not null default 'progress',
  created_at timestamptz not null default now(),
  constraint programme_watchers_contact check (email is not null or phone is not null or user_id is not null)
);

create unique index if not exists programme_watchers_email_uidx
  on public.programme_watchers (project_id, lower(email))
  where email is not null;

create index if not exists programme_watchers_project_idx
  on public.programme_watchers (project_id, created_at desc);

alter table public.programme_progress_updates enable row level security;
alter table public.programme_watchers enable row level security;

drop policy if exists "public read published progress" on public.programme_progress_updates;
create policy "public read published progress"
  on public.programme_progress_updates for select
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

drop policy if exists "owner read progress" on public.programme_progress_updates;
create policy "owner read progress"
  on public.programme_progress_updates for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all progress" on public.programme_progress_updates;
create policy "service all progress"
  on public.programme_progress_updates for all
  to service_role
  using (true) with check (true);

drop policy if exists "owner read watchers" on public.programme_watchers;
create policy "owner read watchers"
  on public.programme_watchers for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all watchers" on public.programme_watchers;
create policy "service all watchers"
  on public.programme_watchers for all
  to service_role
  using (true) with check (true);
