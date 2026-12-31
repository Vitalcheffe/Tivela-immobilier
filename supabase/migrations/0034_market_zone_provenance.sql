-- Provenance facultative sur les agrégats de zone.
-- Aucune écriture de valeurs : les colonnes restent nulles tant que l'opérateur
-- n'a pas une source et une fenêtre d'observation réelles.
-- L'application dégrade proprement si cette migration n'est pas encore appliquée.

ALTER TABLE public.market_zones
  ADD COLUMN IF NOT EXISTS observation_start date,
  ADD COLUMN IF NOT EXISTS observation_end date,
  ADD COLUMN IF NOT EXISTS source_kind text,
  ADD COLUMN IF NOT EXISTS band_method text;

COMMENT ON COLUMN public.market_zones.observation_start IS 'Début de la fenêtre d''observation, si connu.';
COMMENT ON COLUMN public.market_zones.observation_end IS 'Fin de la fenêtre d''observation, si connu.';
COMMENT ON COLUMN public.market_zones.source_kind IS 'observed | tivela_aggregate | estimated_from_median | official_index';
COMMENT ON COLUMN public.market_zones.band_method IS 'observed_quartile | estimated_from_median';

-- Le défaut historique attribuait à tort un niveau MAD/m² à l'IPAI.
ALTER TABLE public.market_zones
  ALTER COLUMN source SET DEFAULT 'Agrégat Tivela anonymisé — indicatif';
