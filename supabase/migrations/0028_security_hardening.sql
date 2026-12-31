-- Tivela 0028 — durcissement : extension vector hors du schéma public, privilèges inutiles retirés.
-- Idempotent. Ne touche ni aux données ni aux policies.

-- 1. L'extension vector n'est utilisée par aucune fonction applicative : on la sort de public
--    (recommandation Supabase : aucune extension dans le schéma exposé). Le type de la colonne
--    properties.embedding suit l'extension, les lignes existantes ne changent pas.
do $$
begin
  if exists (select 1 from pg_extension e join pg_namespace n on n.oid = e.extnamespace where e.extname = 'vector' and n.nspname = 'public') then
    alter extension vector set schema extensions;
  end if;
end $$;

-- 2. Les rôles clients passent uniquement par l'API (PostgREST) : ils n'ont jamais besoin de
--    TRUNCATE, TRIGGER ou REFERENCES, que les privilèges par défaut de Supabase accordent quand même.
do $$
declare
  t text;
begin
  for t in
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
  loop
    execute format('revoke truncate, trigger, references on public.%I from anon, authenticated', t);
  end loop;
end $$;

alter default privileges in schema public revoke truncate, trigger, references on tables from anon;
alter default privileges in schema public revoke truncate, trigger, references on tables from authenticated;
