-- Tivela Immobilier — Purge de la donnée de démo (2026-12-30)
-- Objectif : ZÉRO donnée markata visible en production.
-- Toutes les lignes présentes en base proviennent du seed de démonstration
-- (biens fictifs type "Anfa Céleste", agences fictives, programmes fictifs).
-- On ne supprime rien (réversible) : on isole les lignes démo derrière is_demo=true
-- et le code applicatif filtre is_demo = false sur toutes les requêtes publiques.

-- 1) Colonnes is_demo manquantes
ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.developer_projects
  ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

-- 2) Marquer l'intégralité du jeu actuel (issu du seed de démo) — réversible
UPDATE public.agencies          SET is_demo = true;
UPDATE public.developer_projects SET is_demo = true;
UPDATE public.properties        SET is_demo = true WHERE is_demo IS NOT TRUE;
UPDATE public.developers        SET is_demo = true;

-- 3) Les leads / conversations / indicateurs marché de démo ne doivent plus
--    apparaître dans les dashboards : ils sont filtrés côté application
--    (aucun is_demo nécessaire : ces tables sont vidées/peuplées par le métier).

-- NOTE : les données de référence "market intelligence" (neighborhoods, zones,
-- price references) restent des contenus éditoriaux sourcés et restent publiées
-- comme estimations, jamais comme annonces.

-- 4) Table des zones de marché : les 62 agrégats (47 Maroc + 15 EAU) quittent
--    les fichiers src/data/*.ts pour vivre en base, administrables.
CREATE TABLE IF NOT EXISTS public.market_zones (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  city text NOT NULL,
  city_label_fr text, city_label_en text, city_label_ar text,
  country text NOT NULL,
  emirate text,
  emirate_label_fr text, emirate_label_en text, emirate_label_ar text,
  name_fr text NOT NULL, name_en text NOT NULL, name_ar text NOT NULL,
  currency text NOT NULL,
  asset_class text NOT NULL DEFAULT 'apartment',
  median_price_per_sqm numeric NOT NULL,
  p25_price_per_sqm numeric,
  p75_price_per_sqm numeric,
  gross_yield_pct numeric,
  yoy_delta_pct numeric,
  sample_count integer,
  confidence text NOT NULL DEFAULT 'medium',
  transfer_fee_rate numeric,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  nearby_slugs jsonb DEFAULT '[]'::jsonb,
  description_fr text, description_en text, description_ar text,
  is_active boolean NOT NULL DEFAULT true,
  source text DEFAULT 'BAM-ANCFCC IPAI / DLD — agrégats anonymisés',
  updated_at timestamptz NOT NULL DEFAULT now()
);
