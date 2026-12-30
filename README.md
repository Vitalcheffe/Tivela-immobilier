# TIVELA IMMOBILIER

Marketplace immobilière search-first et studio de commercialisation IA — Maroc (Casablanca, Bouskoura, Casa Anfa, Dar Bouazza, Marrakech, Tanger) ↔ Dubaï (Palm Jumeirah, Downtown, Dubai Hills, Marina, Creek Harbour).

Next.js 15 · TypeScript · Tailwind · Leaflet · Supabase · next-intl (FR/EN/AR + RTL) · MAD/AED/EUR/USD

## Démarrage

```bash
npm install
npm run dev
```

Le site public fonctionne sans clé : catalogue de démonstration clairement étiqueté.

`/admin` reste **verrouillé** tant que `ADMIN_PASSWORD` et `ADMIN_SESSION_SECRET` ne sont pas définis.

```bash
npm run typecheck
npm run lint
npm run build
```

## Variables d'environnement

Voir `.env.example`.

| Variable | Rôle |
|---|---|
| `ADMIN_PASSWORD` | Mot de passe console `/admin` |
| `ADMIN_SESSION_SECRET` | Signature HMAC du cookie de session admin |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Lecture catalogue |
| `SUPABASE_SERVICE_ROLE_KEY` | Leads, conversations, previews (serveur uniquement) |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `XAI_API_KEY` | Concierge LLM (sinon moteur local) |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Bouton WhatsApp |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PAYMENT_LINK_*` | Paiement en ligne (sinon onboarding WhatsApp VIP) |
| `RESEND_API_KEY` / `NOTIFY_EMAIL` | Alertes leads |

## Supabase

1. Exécuter `supabase/migrations/0001_schema.sql` puis `0002_rls_admin.sql`, `0003_multirole.sql`, `0004_rbac_agency_seats.sql`, `0005_billing_upgrade_source.sql`, `0006_widen_leads_status.sql`, `20261230_purge_demo_data.sql`, `0007_harden_auth_rls_leads.sql` et `0008_admin_staff_accounts.sql`.
2. Renseigner les clés.
3. `npm run seed`.

RLS : lecture publique du catalogue ; insertion publique contrainte des leads ; lecture/écriture des leads réservée aux admins authentifiés et au service role.

## Auth Supabase

Parcours : `/login`, `/signup`, `/confirm-email`, `/forgot-password`, `/reset-password`, callback `/[locale]/auth/callback`.

Réglages dashboard (SMTP, Confirm email, Redirect URLs, templates) : voir `docs/supabase-auth.md`.

Le rôle vient de `user_profiles`, jamais d’un choix admin à l’inscription publique.

La console `/admin` n’utilise plus de mot de passe partagé. Après 0008, `amine@tivela.ma` est super admin dès que ce compte Auth existe.

## Sécurité admin

- `/admin/*` et `/api/admin/*` exigent une session signée.
- `PATCH /api/admin/leads` renvoie 401 sans session.
- Les leads ne sont plus lus avec la clé anon.

## Previews Studio

- `/preview/atlas-horizon?token=TIVELA-AH-2026`
- `/preview/meridian-gulf?token=TIVELA-MG-2026`

Le concierge de preview appelle `/api/chat` (LLM si clé, sinon moteur local) avec le token vérifié côté serveur.

## Données

Les biens, prix et rendements de démo sont indicatifs. Aucun RC, ICE ou capital social n’est inventé.
