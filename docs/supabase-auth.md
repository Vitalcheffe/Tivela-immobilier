# Supabase Auth — état production et réglages restants

Production : Site URL `https://tivela.ma`, Confirm email ON, Redirect URLs incluant `/{fr,en,ar}/auth/callback` et `/admin`. Les migrations `0001` à `0012` sont appliquées. `0013` et `0014` suivent. Le SMTP Resend est actif.

## Authentication → Providers → Email

- Email activé.
- **Confirm email : ON.**
- Inscriptions anonymes désactivées.

Le rôle public (`buyer`, `seller`, `agent`, `agency_owner`, `developer`) est choisi à l’inscription et stocké dans `user_profiles`. **Admin n’est pas un rôle d’inscription publique.** La console `/admin` utilise un compte Supabase présent dans `admin_staff`. Le super admin est `amine@tivela.ma`.

Les invitations staff et managed passent par `inviteUserByEmail`. SMTP doit rester configuré. `/admin` est une Redirect URL autorisée.

## Authentication → URL configuration

Site URL :

- Production : `https://tivela.ma`
- Local : `http://localhost:3000`

Redirect URLs :

- `https://tivela.ma/fr/auth/callback`
- `https://tivela.ma/en/auth/callback`
- `https://tivela.ma/ar/auth/callback`
- `https://tivela.ma/auth/callback`
- `https://tivela.ma/admin`
- `http://localhost:3000/fr/auth/callback`
- `http://localhost:3000/en/auth/callback`
- `http://localhost:3000/ar/auth/callback`
- `http://localhost:3000/auth/callback`
- `http://localhost:3000/admin`

Les e-mails de confirmation, de lien magique et de reset reviennent sur `/auth/callback`, qui échange le `code` contre une session cookie.

## Authentication → SMTP

Le SMTP Resend est actif en production pour le domaine `tivela.ma` :

- Sender name : `Tivela Immobilier`
- Sender email : une adresse du domaine, par ex. `noreply@tivela.ma`

`RESEND_API_KEY` et `NOTIFY_EMAIL` sont définis dans Vercel (Production et Preview). Les e-mails applicatifs (bienvenue, lead, invitation) passent par Resend. Ils ne remplacent pas les e-mails Auth de Supabase.

## Authentication → Email templates

Le lien doit utiliser `{{ .ConfirmationURL }}`.

Templates concernés :

- Confirm signup
- Invite user
- Reset password
- Magic Link

## Sessions

L’app utilise `@supabase/ssr` : cookies de session, rafraîchis par le middleware.

## Onboarding

- Self-serve : inscription, confirmation, activation automatique, palier `basic`.
- Managed : le staff crée l’organisation et le compte propriétaire depuis `/admin/accounts/onboard`. Palier `premium`, drapeau `managed`.
- Staff : invitation depuis la console, droits super admin ou permissions granulaires, journal `admin_audit_log`.

## Migration 0010

`supabase/migrations/0010_rate_limit_hits.sql` est appliquée en production. La limitation de débit des routes sensibles utilise la table `rate_limit_hits`.

## Checklist de recette

1. Inscription acheteur → e-mail de confirmation → callback → `/fr/workspace/acheteur`.
2. Connexion avant confirmation → page `/confirm-email` + renvoi.
3. Mot de passe oublié → e-mail → `/reset-password` → nouveau mot de passe → dashboard du rôle.
4. Un acheteur qui ouvre `/fr/workspace/agence` est renvoyé vers son dashboard.
5. `/admin` exige un compte `admin_staff` actif. Un visiteur non staff est renvoyé.
