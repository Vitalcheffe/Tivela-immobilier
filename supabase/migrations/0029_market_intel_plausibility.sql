-- Tivela 0029 — la veille marché ne publie que des prix plausibles et suffisamment appuyés.
-- Idempotent. Les lignes issues d'un seul bloc (ex. 833 DH/m² lu par erreur) sortent de la vue publique.

create or replace view public.market_intel_public as
  select city,
         zone,
         property_type,
         country,
         currency,
         percentile_cont(0.5) within group (order by price_per_sqm_median) as price_per_sqm_median,
         sum(listing_volume)::integer as listing_volume,
         sum(sample_count)::integer as sample_count,
         avg(trend_pct) as trend_pct,
         max(period) as period,
         max(collected_at) as collected_at
  from public.market_intel_aggregates
  where price_per_sqm_median is not null
    and sample_count >= 5
    and ((currency = 'MAD' and price_per_sqm_median between 3000 and 60000)
      or (currency = 'AED' and price_per_sqm_median between 5000 and 80000))
  group by city, zone, property_type, country, currency;

alter view public.market_intel_public set (security_invoker = true);

-- Purge des agrégats déjà stockés qui ne respectent pas ces règles.
delete from public.market_intel_aggregates
  where price_per_sqm_median is not null
    and (sample_count < 5
      or (currency = 'MAD' and price_per_sqm_median not between 3000 and 60000)
      or (currency = 'AED' and price_per_sqm_median not between 5000 and 80000));
