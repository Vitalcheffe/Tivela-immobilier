-- Autorise la source billing_upgrade pour les intentions d'abonnement /tarifs.

alter table leads drop constraint if exists leads_source_check;
alter table leads
  add constraint leads_source_check
  check (source in ('web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure', 'billing_upgrade'));

drop policy if exists "public insert leads" on leads;
create policy "public insert leads"
  on leads for insert
  to anon, authenticated
  with check (
    source in ('web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure', 'billing_upgrade')
    and lead_score >= 0 and lead_score <= 100
    and status = 'new'
  );
