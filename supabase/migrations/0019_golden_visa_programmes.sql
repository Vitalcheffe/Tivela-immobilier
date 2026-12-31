-- Tivela 0019 — programmes publiés dont le prix d’appel atteint le seuil Golden Visa.
-- Agent A. Idempotent. Vue security_invoker : s’appuie sur la RLS catalogue.

create or replace view public.golden_visa_programmes
with (security_invoker = true) as
select
  id,
  slug,
  city,
  zone,
  country,
  coalesce(title_fr, title) as title_fr,
  coalesce(title_en, title) as title_en,
  coalesce(title_ar, title) as title_ar,
  price_from_aed,
  price_from_mad,
  currency,
  status,
  publication_state
from public.developer_projects
where coalesce(is_demo, false) = false
  and publication_state = 'published'
  and country = 'AE'
  and city = 'dubai'
  and price_from_aed is not null
  and price_from_aed >= 2000000;

revoke all on public.golden_visa_programmes from anon, authenticated;
grant select on public.golden_visa_programmes to anon, authenticated, service_role;
