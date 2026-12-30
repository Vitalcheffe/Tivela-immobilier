-- Tivela 0009 — verrouillage des fonctions SECURITY DEFINER et search_path.
-- À exécuter APRÈS 0008_admin_staff_accounts.sql. Idempotent.

-- Promotion super admin : réservée au serveur (service_role).
revoke execute on function public.promote_super_admin(text) from public, anon, authenticated;
grant execute on function public.promote_super_admin(text) to service_role;

-- Fonctions trigger : jamais appelées directement via l'API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.promote_pending_super_admin() from public, anon, authenticated;
grant execute on function public.handle_new_user() to service_role;
grant execute on function public.promote_pending_super_admin() to service_role;

-- search_path figé.
alter function public.tivela_signup_role(text) set search_path = public, pg_temp;
alter function public.set_updated_at() set search_path = public, pg_temp;

-- Fonctions d'aide RLS : aucune policy accessible à anon ne les appelle.
-- authenticated les garde, car les policies les utilisent.
revoke execute on function public.is_tivela_admin() from public, anon;
revoke execute on function public.is_tivela_role(text) from public, anon;
revoke execute on function public.tivela_agency_id() from public, anon;
revoke execute on function public.tivela_profile_role() from public, anon;
revoke execute on function public.can_view_seller_contact(text, text) from public, anon;
grant execute on function public.is_tivela_admin() to authenticated, service_role;
grant execute on function public.is_tivela_role(text) to authenticated, service_role;
grant execute on function public.tivela_agency_id() to authenticated, service_role;
grant execute on function public.tivela_profile_role() to authenticated, service_role;
grant execute on function public.can_view_seller_contact(text, text) to authenticated, service_role;
