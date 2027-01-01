-- Tivela 0038 — annotations de plans, catégories galerie, orientation lot.
-- Additif. Idempotent. RLS inchangé sur les tables existantes.
-- Ne pas appliquer en production depuis l’agent. 0037 reste aussi en attente.

alter table public.programme_plan_sheets add column if not exists rooms jsonb not null default '[]';
alter table public.programme_plan_sheets add column if not exists furniture_url text;
alter table public.programme_plan_sheets add column if not exists north_deg numeric;
alter table public.programme_plan_sheets add column if not exists pdf_url text;

alter table public.programme_lots add column if not exists balcony_orientation text;
alter table public.programme_lots add column if not exists building_label text;

alter table public.programme_media add column if not exists room_category text;

alter table public.programme_plan_hotspots add column if not exists building_label text;
