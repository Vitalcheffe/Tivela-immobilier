-- Widen leads.status so /admin can set contacted without a CHECK violation.
-- Idempotent: drops named and unnamed status CHECK constraints, then re-adds
-- leads_status_check allowing ('new', 'contacted', 'qualified', 'visit', 'closed').

do $$
declare
  rec record;
begin
  for rec in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'leads'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%status%'
      and pg_get_constraintdef(c.oid) not ilike '%lead_score%'
      and pg_get_constraintdef(c.oid) not ilike '%source%'
  loop
    execute format('alter table public.leads drop constraint if exists %I', rec.conname);
  end loop;
end $$;

alter table public.leads drop constraint if exists leads_status_check;

alter table public.leads
  add constraint leads_status_check
  check (status in ('new', 'contacted', 'qualified', 'visit', 'closed'));
