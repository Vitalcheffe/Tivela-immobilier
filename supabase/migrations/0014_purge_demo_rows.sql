-- Tivela 0014 — suppression des lignes fictives encore marquées is_demo.
-- Les agrégats marché (market_zones, neighborhoods, market_snapshots) restent :
-- ce sont des contenus éditoriaux sourcés, pas des annonces.

delete from public.properties where is_demo = true;
delete from public.developer_projects where is_demo = true;
delete from public.agencies where is_demo = true;
delete from public.developers where is_demo = true;
