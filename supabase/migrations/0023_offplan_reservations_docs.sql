-- Tivela 0023 — réservation / option 48 h, acompte derrière PAYMENTS_ENABLED, documents contre lead.
-- Agent B. Idempotent.

alter table public.developer_projects add column if not exists reservation_deposit numeric;
alter table public.developer_projects add column if not exists reservation_currency text;

create table if not exists public.programme_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  kind text not null check (kind in ('brochure', 'plans', 'contract', 'other')),
  title_fr text not null default '',
  title_en text not null default '',
  title_ar text not null default '',
  storage_path text,
  public_url text,
  gated boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists programme_documents_project_idx
  on public.programme_documents (project_id, kind);

create table if not exists public.programme_document_grants (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  document_id uuid references public.programme_documents(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  email text,
  token text not null unique,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

create index if not exists programme_document_grants_token_idx
  on public.programme_document_grants (token);

create table if not exists public.programme_reservations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  lot_id uuid not null references public.programme_lots(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  buyer_name text,
  buyer_email text,
  buyer_phone text,
  status text not null default 'requested'
    check (status in ('requested', 'option_48h', 'confirmed', 'expired', 'cancelled', 'rejected')),
  option_expires_at timestamptz,
  deposit_amount numeric,
  deposit_currency text,
  payment_status text not null default 'not_required'
    check (payment_status in ('not_required', 'pending', 'paid', 'failed', 'disabled')),
  payment_url text,
  developer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists programme_reservations_project_idx
  on public.programme_reservations (project_id, status, created_at desc);
create index if not exists programme_reservations_lot_idx
  on public.programme_reservations (lot_id, status);
create index if not exists programme_reservations_expiry_idx
  on public.programme_reservations (status, option_expires_at)
  where status = 'option_48h';

drop trigger if exists programme_reservations_updated_at on public.programme_reservations;
create trigger programme_reservations_updated_at
  before update on public.programme_reservations
  for each row execute function set_updated_at();

alter table public.programme_documents enable row level security;
alter table public.programme_document_grants enable row level security;
alter table public.programme_reservations enable row level security;

-- Les URL des documents restent côté serveur : le public ne lit que les pièces non gated.
drop policy if exists "public read published document titles" on public.programme_documents;
drop policy if exists "public read ungated documents" on public.programme_documents;
create policy "public read ungated documents"
  on public.programme_documents for select
  to anon, authenticated
  using (
    gated = false
    and exists (
      select 1 from public.developer_projects p
      where p.id = project_id
        and p.is_demo = false
        and p.publication_state = 'published'
        and p.status in ('launching', 'selling', 'sold_out', 'delivered')
    )
  );

drop policy if exists "owner read documents" on public.programme_documents;
create policy "owner read documents"
  on public.programme_documents for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all documents" on public.programme_documents;
create policy "service all documents"
  on public.programme_documents for all
  to service_role
  using (true) with check (true);

drop policy if exists "service all document grants" on public.programme_document_grants;
create policy "service all document grants"
  on public.programme_document_grants for all
  to service_role
  using (true) with check (true);

drop policy if exists "owner read reservations" on public.programme_reservations;
create policy "owner read reservations"
  on public.programme_reservations for select
  to authenticated
  using (
    is_tivela_admin()
    or exists (
      select 1 from public.developer_projects p
      where p.id = project_id and p.developer_user_id = (auth.uid())::text
    )
  );

drop policy if exists "service all reservations" on public.programme_reservations;
create policy "service all reservations"
  on public.programme_reservations for all
  to service_role
  using (true) with check (true);
