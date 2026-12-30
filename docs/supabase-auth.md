# Supabase Auth — réglages à faire par le propriétaire

Ces réglages ne sont pas appliqués par le code. À faire dans le dashboard Supabase du projet Tivela, puis redéployer si besoin.

## Authentication → Providers → Email

- Activer Email.
- **Confirm email : ON.** Sans cela, un compte entre dans le workspace avant d’avoir prouvé l’adresse.
- Désactiver les inscriptions anonymes.

Le rôle public (`buyer`, `seller`, `agent`, `agency_owner`, `developer`) est choisi à l’inscription et stocké dans `user_profiles`. **Admin n’est pas un rôle d’inscription publique.** La console `/admin` utilise un compte Supabase présent dans `admin_staff`. Le super admin propriétaire est `amine@tivela.ma` : la migration 0008 le promeut si le compte Auth existe, sinon au premier signup ou à la première invitation.

Les invitations staff et managed envoient un e-mail Supabase (`inviteUserByEmail`). SMTP doit être configuré, et `/admin` doit être une Redirect URL autorisée si le lien revient vers la console.

## Authentication → URL configuration

Site URL :

- Production : `https://tivela.ma`
- Local : `http://localhost:3000`

Redirect URLs (ajouter toutes) :

- `https://tivela.ma/fr/auth/callback`
- `https://tivela.ma/en/auth/callback`
- `https://tivela.ma/ar/auth/callback`
- `https://tivela.ma/auth/callback`
- `http://localhost:3000/fr/auth/callback`
- `http://localhost:3000/en/auth/callback`
- `http://localhost:3000/ar/auth/callback`
- `http://localhost:3000/auth/callback`

Les e-mails de confirmation, de lien magique et de reset doivent revenir sur `/auth/callback`, qui échange le `code` contre une session cookie.

## Authentication → SMTP

L’envoi intégré Supabase est limité et souvent classé en spam. Configurer un SMTP dédié (domaine `tivela.ma`) :

- Host, port, user, password
- Sender name : `Tivela Immobilier`
- Sender email : une adresse du domaine, par ex. `noreply@tivela.ma`

Sans SMTP, la confirmation d’e-mail et le reset peuvent ne pas arriver en production.

## Authentication → Email templates

Garder les templates par défaut ou les traduire. Le lien doit utiliser `{{ .ConfirmationURL }}` (il pointe déjà vers la Redirect URL).

Templates concernés :

- Confirm signup
- Reset password
- Magic Link

## Sessions

L’app utilise `@supabase/ssr` : cookies de session, rafraîchis par le middleware. Ne pas repasser le client navigateur en `localStorage` seul, sinon le middleware ne voit plus la session.

## Migration SQL

Exécuter `supabase/migrations/0007_harden_auth_rls_leads.sql` **avant** de compter sur les profils, l’annuaire public et l’isolation des leads. Le trigger `on_auth_user_created` crée `user_profiles` à l’inscription. Le serveur recopie ensuite le rôle dans `app_metadata.tivela_role` (non modifiable par l’utilisateur) pour le middleware.

## Checklist de recette

1. Inscription acheteur → e-mail de confirmation → callback → `/fr/workspace/acheteur`.
2. Connexion avant confirmation → page `/confirm-email` + renvoi.
3. Mot de passe oublié → e-mail → `/reset-password` → nouveau mot de passe → dashboard du rôle.
4. Un acheteur qui ouvre `/fr/workspace/agence` est renvoyé vers son dashboard.
5. `/admin` reste derrière le mot de passe console.
