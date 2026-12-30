-- Tivela 0008 — comptes admin réels, permissions, audit, onboarding.
-- À exécuter APRÈS 0007_harden_auth_rls_leads.sql.
-- Ne pas appliquer automatiquement. Idempotent autant que possible.

-- ———————————————————————— Comptes ————————————————————————
alter table public.user_profiles
  add column if not exists status text not null default 'active';
alter table public.user_profiles
  add column if not exists account_tier text not null default 'basic';
alter table public.user_profiles
  add column if not exists managed boolean not null default false;
alter table public.user_profiles
  add column if not exists suspended_at timestamptz;
alter table public.user_profiles
  add column if not exists suspended_reason text;

alter table public.user_profiles drop constraint if exists user_profiles_status_check;
alter table public.user_profiles
  add constraint user_profiles_status_check check (status in ('active', 'suspended'));
alter table public.user_profiles drop constraint if exists user_profiles_tier_check;
alter table public.user_profiles
  add constraint user_profiles_tier_check check (account_tier in ('basic', 'premium'));

alter table public.agencies
  add column if not exists managed boolean not null default false;
alter table public.agencies
  add column if not exists suspended boolean not null default false;
alter table public.agencies
  add column if not exists account_tier text not null default 'basic';

-- Petites agences self-serve déjà créées non vérifiées : palier basic, vérifiées.
update public.agencies
set verified = true
where is_demo = false
  and managed = false
  and verified = false
  and suspended = false;

-- ———————————————————————— Permissions admin ————————————————————————
create table if not exists public.admin_permissions (
  key text primary key,
  label_fr text not null
);

insert into public.admin_permissions (key, label_fr) values
  ('listings.manage', 'Gérer les annonces'),
  ('agencies.verify', 'Vérifier les agences'),
  ('leads.manage', 'Gérer les leads'),
  ('users.manage', 'Gérer les comptes'),
  ('analytics.view', 'Voir les analytics'),
  ('billing.manage', 'Gérer la facturation'),
  ('content.manage', 'Gérer le contenu'),
  ('staff.manage', 'Gérer le staff'),
  ('audit.view', 'Voir le journal d’audit')
on conflict (key) do nothing;

create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  is_super_admin boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.admin_roles (slug, name, is_super_admin)
values ('super_admin', 'Super admin', true)
on conflict (slug) do update set is_super_admin = true, name = excluded.name;

create table if not exists public.admin_role_permissions (
  role_id uuid not null references public.admin_roles(id) on delete cascade,
  permission_key text not null references public.admin_permissions(key) on delete cascade,
  primary key (role_id, permission_key)
);

insert into public.admin_role_permissions (role_id, permission_key)
select r.id, p.key
from public.admin_roles r
cross join public.admin_permissions p
where r.slug = 'super_admin'
on conflict do nothing;

create table if not exists public.admin_staff (
  id uuid primary key default gen_random_uuid(),
  user_id text unique,
  email text not null,
  role_id uuid not null references public.admin_roles(id),
  status text not null default 'invited' check (status in ('invited', 'active', 'suspended')),
  invited_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists admin_staff_email_uidx on public.admin_staff (lower(email));

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_user_id text,
  actor_email text,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists admin_audit_created_idx on public.admin_audit_log (created_at desc);

create table if not exists public.pending_super_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into public.pending_super_admins (email)
values ('amine@tivela.ma')
on conflict (email) do nothing;

-- ———————————————————————— Promotion super admin ————————————————————————
create or replace function public.promote_super_admin(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id text;
  v_role_id uuid;
  v_email text := lower(trim(p_email));
begin
  if v_email is null or v_email = '' then
    return;
  end if;

  select id::text into v_user_id
  from auth.users
  where lower(email) = v_email
  limit 1;

  select id into v_role_id from public.admin_roles where slug = 'super_admin' limit 1;
  if v_role_id is null then
    return;
  end if;

  if v_user_id is null then
    insert into public.pending_super_admins (email) values (v_email)
    on conflict (email) do nothing;
    return;
  end if;

  insert into public.user_profiles (user_id, role, email, status, account_tier, managed)
  values (v_user_id, 'admin', v_email, 'active', 'premium', true)
  on conflict (user_id) do update
    set role = 'admin',
        email = coalesce(public.user_profiles.email, excluded.email),
        status = 'active',
        managed = true;

  insert into public.admin_staff (user_id, email, role_id, status)
  values (v_user_id, v_email, v_role_id, 'active')
  on conflict (user_id) do update
    set role_id = excluded.role_id,
        email = excluded.email,
        status = 'active',
        updated_at = now();

  delete from public.pending_super_admins where email = v_email;
end;
$$;

create or replace function public.promote_pending_super_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is not null and exists (
    select 1 from public.pending_super_admins where email = lower(new.email)
  ) then
    perform public.promote_super_admin(new.email);
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_promote_super_admin on auth.users;
create trigger on_auth_user_promote_super_admin
  after insert on auth.users
  for each row execute function public.promote_pending_super_admin();

-- Compte déjà présent dans Auth : promotion immédiate. Sinon, en attente du premier signup/invite.
select public.promote_super_admin('amine@tivela.ma');

-- ———————————————————————— RLS ————————————————————————
alter table public.admin_permissions enable row level security;
alter table public.admin_roles enable row level security;
alter table public.admin_role_permissions enable row level security;
alter table public.admin_staff enable row level security;
alter table public.admin_audit_log enable row level security;
alter table public.pending_super_admins enable row level security;

drop policy if exists "service all admin_permissions" on public.admin_permissions;
create policy "service all admin_permissions" on public.admin_permissions for all to service_role using (true) with check (true);
drop policy if exists "service all admin_roles" on public.admin_roles;
create policy "service all admin_roles" on public.admin_roles for all to service_role using (true) with check (true);
drop policy if exists "service all admin_role_permissions" on public.admin_role_permissions;
create policy "service all admin_role_permissions" on public.admin_role_permissions for all to service_role using (true) with check (true);
drop policy if exists "service all admin_staff" on public.admin_staff;
create policy "service all admin_staff" on public.admin_staff for all to service_role using (true) with check (true);
drop policy if exists "service all admin_audit_log" on public.admin_audit_log;
create policy "service all admin_audit_log" on public.admin_audit_log for all to service_role using (true) with check (true);
drop policy if exists "service all pending_super_admins" on public.pending_super_admins;
create policy "service all pending_super_admins" on public.pending_super_admins for all to service_role using (true) with check (true);

-- Un membre du staff lit sa propre ligne. Aucune lecture anon.
drop policy if exists "staff read own admin_staff" on public.admin_staff;
create policy "staff read own admin_staff"
  on public.admin_staff for select to authenticated
  using (user_id = auth.uid()::text);

revoke all on public.admin_permissions from anon, authenticated;
revoke all on public.admin_roles from anon, authenticated;
revoke all on public.admin_role_permissions from anon, authenticated;
revoke all on public.admin_audit_log from anon, authenticated;
revoke all on public.pending_super_admins from anon, authenticated;
grant select on public.admin_staff to authenticated;
