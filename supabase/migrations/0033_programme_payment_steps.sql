-- 0033 — Échéanciers d'encaissement des réservations promoteur.
-- Une ligne par étape du plan de paiement de chaque réservation confirmée :
-- montant calculé depuis le prix du lot et le pourcentage du plan, échéance
-- et statut suivis par le promoteur. Accès service_role uniquement (workspace).

create table if not exists public.programme_payment_steps (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.programme_reservations(id) on delete cascade,
  project_id uuid not null references public.developer_projects(id) on delete cascade,
  lot_code text not null default '',
  step_index integer not null,
  label text not null,
  pct numeric not null,
  amount numeric not null,
  currency text not null default 'MAD',
  due_date timestamptz,
  status text not null default 'pending' check (status in ('pending', 'paid', 'late')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (reservation_id, step_index)
);

create index if not exists programme_payment_steps_project_idx
  on public.programme_payment_steps (project_id, status);
create index if not exists programme_payment_steps_reservation_idx
  on public.programme_payment_steps (reservation_id);

alter table public.programme_payment_steps enable row level security;

revoke all on table public.programme_payment_steps from anon, authenticated;
grant select, insert, update, delete on table public.programme_payment_steps to service_role;
