-- Tivela 0030 — vue publique en security_invoker, tables internes fermées.

alter view public.market_intel_public set (security_invoker = true);

grant select (
  city,
  zone,
  property_type,
  country,
  currency,
  price_per_sqm_median,
  listing_volume,
  sample_count,
  trend_pct,
  period,
  collected_at
) on public.market_intel_aggregates to anon, authenticated;

drop policy if exists "public read market intel aggregates" on public.market_intel_aggregates;
create policy "public read market intel aggregates"
  on public.market_intel_aggregates
  for select
  to anon, authenticated
  using (price_per_sqm_median is not null);

revoke all on public.admin_users from anon, authenticated;
revoke all on public.agent_pitches from anon, authenticated;
revoke all on public.seller_mandates from anon, authenticated;

drop policy if exists "no direct access admin_users" on public.admin_users;
create policy "no direct access admin_users"
  on public.admin_users
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "no direct access agent_pitches" on public.agent_pitches;
create policy "no direct access agent_pitches"
  on public.agent_pitches
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "no direct access seller_mandates" on public.seller_mandates;
create policy "no direct access seller_mandates"
  on public.seller_mandates
  for all
  to anon, authenticated
  using (false)
  with check (false);
