# TIVELA IMMOBILIER

Marketplace immobilière search-first et studio de commercialisation IA — Maroc (Casablanca, Bouskoura, Casa Anfa, Dar Bouazza, Marrakech, Rabat, Tanger, Agadir) et Dubaï (Palm Jumeirah, Downtown, Dubai Hills, Marina, Business Bay, JVC, Creek Harbour, Emirates Hills, Meydan).

Les guides marché publiés couvrent 56 zones au Maroc et à Dubaï. Abu Dhabi, Ras Al Khaimah et Charjah ne sont pas encore des marchés catalogue.

Next.js 15 · React 19 · TypeScript · Tailwind · Leaflet · MapLibre · Supabase · next-intl (FR/EN/AR + RTL) · MAD/AED/EUR/USD

URL canonique : `https://tivela.ma`

## Démarrage

```bash
npm install
npm run dev
```

Le site public fonctionne sans clé : les états vides restent explicites tant que le catalogue réel est vide.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run perf
```

La CI GitHub exécute ces cinq commandes sur Node 22. `npm run perf` applique le budget de performance mobile (`scripts/perf-budget.mjs`) : Lighthouse en 4G lent / CPU ×4 avec WebGL logiciel (chemin des téléphones réels), médiane de 3 passages, LCP ≤ 2,5 s sur les 6 pages mesurées, CLS ≤ 0,1, poids des scripts plafonné par page. Les scores accessibilité et SEO alertent sans bloquer. Pour mesurer la production : `npm run perf -- --base https://tivela.ma --runs 2`.

## Variables d'environnement

Voir `.env.example`.

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Origine canonique, `https://tivela.ma` en production. Le film de l'accueil se gère dans `/admin/content`, sans variable |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth cookie et lecture catalogue |
| `SUPABASE_SERVICE_ROLE_KEY` | Profils, leads, staff, invitations (serveur uniquement) |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `XAI_API_KEY` | Concierge LLM (sinon moteur local) |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Bouton WhatsApp |
| `WHATSAPP_APP_SECRET` | Signature HMAC obligatoire du webhook |
| `RESEND_API_KEY` | E-mails transactionnels. Défini en production et preview Vercel |
| `RESEND_FROM` | Expéditeur Resend, défaut `Tivela Immobilier <noreply@tivela.ma>` |
| `NOTIFY_EMAIL` | Boîte admin qui reçoit les alertes lead. Défini en production et preview Vercel |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PAYMENT_LINK_*` | Paiement en ligne (sinon onboarding WhatsApp VIP) |

`/admin` s’ouvre avec un compte Supabase présent dans `admin_staff`. Il n’y a plus de mot de passe console partagé.

## Supabase

Les migrations `0001` à `0040` sont appliquées en production, ainsi que `20261230_purge_demo_data.sql` (état vérifié le 2027-01-02, voir `docs/continuity.md`). `0039_advisor_conversation_context.sql` ajoute `page_path` et `summary` sur `ai_conversations`. La prochaine migration libre est `0041`. `0015_catalog_supply_engine.sql` ajoute jobs PDF, import, flux et veille marché.

1. `0001_schema.sql` — catalogue, leads, conversations
2. `0002_rls_admin.sql` — RLS catalogue
3. `0003_multirole.sql` — rôles
4. `0004_rbac_agency_seats.sql` — profils, agences, sièges
5. `0005_billing_upgrade_source.sql` — source d’upgrade
6. `0006_widen_leads_status.sql` — statuts lead
7. `20261230_purge_demo_data.sql` — purge des lignes de démo
8. `0007_harden_auth_rls_leads.sql` — profil à l’inscription, leads isolés, lecture publique bornée
9. `0008_admin_staff_accounts.sql` — staff, permissions, audit, paliers de compte
10. `0009_lock_security_definer.sql` — fonctions security definer fermées au public
11. `0010_rate_limit_hits.sql` — compteur de limitation durable, appliqué en production
12. `0011_supply_publication.sql` — publication self-serve et modération
13. `0012_lead_routing_alerts.sql` — routage, SLA, recherches sauvegardées
14. `0013_ops_realtime_billing.sql` — pipeline, notifications, analytics, plans, Realtime
15. `0014_purge_demo_rows.sql` — suppression des lignes `is_demo`
16. `0015_catalog_supply_engine.sql` — jobs catalogue, import, flux CRM, veille marché agrégée
17. `0016_market_price_series.sql` — vue prix annonces et instantanés mensuels
18. `0017_neighborhood_poi_cache.sql` — cache POI quartier
19. `0018_market_reports.sql` — rapports mensuels et abonnés
20. `0019_golden_visa_programmes.sql` — programmes au seuil Golden Visa
21. `0020`–`0023` — neuf immersif : plans de masse/étage et lots, médias et mini-site, suivi de chantier, réservations et documents
22. `0024`–`0027` — assistant IA, WhatsApp, visites, textes d’annonce, recommandations. Canal WhatsApp : `docs/whatsapp.md`.
23. `0030_qa_security_hardening.sql` — vue publique en `security_invoker`, tables internes fermées à anon et authenticated
24. `0031_catalog_import_mime.sql` — CSV et Excel acceptés dans le bucket `listing-media`
25. `0028_security_hardening.sql` — extension `vector` déplacée dans `extensions`, privilèges TRUNCATE/TRIGGER/REFERENCES retirés à anon et authenticated
26. `0029_market_intel_plausibility.sql` — la vue `market_intel_public` ne publie que des prix plausibles appuyés sur au moins 5 annonces
27. `0032_onboarding_progress.sql` — progression d'onboarding par compte (5 étapes par rôle, RLS par utilisateur)
28. `0033_programme_payment_steps.sql` — échéanciers d'encaissement des réservations promoteur (service_role uniquement)
29. `0034_market_zone_provenance.sql` — colonnes de provenance facultatives sur `market_zones`
30. `0035_diaspora_progress.sql` — progression du protocole diaspora, RLS par utilisateur
31. `0036_investor_desk.sql` — bureau investisseur (ticket, veille, mémos, alertes), RLS par utilisateur
32. `0037`–`0038` — champs catalogue programme, plans et médias
33. `0039_advisor_conversation_context.sql` — `page_path` et `summary` sur `ai_conversations` (additive, appliquée en production)
34. `0040_site_settings_media.sql` — réglages du site et bucket `site-media` (film de l'accueil depuis `/admin/content`)

Renseigner les clés, puis `npm run seed` seulement pour un environnement hors production.

## Auth et comptes

Parcours public : `/login`, `/signup`, `/confirm-email`, `/forgot-password`, `/reset-password`, callback `/[locale]/auth/callback`.

Réglages dashboard déjà posés en production : Site URL `https://tivela.ma`, Confirm email ON, redirects `/{fr,en,ar}/auth/callback` et `/admin`. Détail : `docs/supabase-auth.md`.

Le rôle vient de `user_profiles`. L’inscription publique accepte `buyer`, `seller`, `agent`, `agency_owner`, `developer`. Admin n’est pas un rôle d’inscription.

Après connexion, chaque rôle arrive sur son espace : `/workspace/acheteur`, `/workspace/proprietaire`, `/workspace/agent`, `/workspace/agence`, `/workspace/promoteur`. Un rôle ne peut pas ouvrir l’espace d’un autre.

### Self-serve

Acheteur, vendeur, agent indépendant et petite agence s’inscrivent seuls. La confirmation d’e-mail active le compte. Les agences et promoteurs self-serve démarrent en palier `basic`. Le staff peut passer un compte en `premium`, le suspendre ou le réactiver.

### Comptes managed

Les grandes agences et les promoteurs sont ouverts par le staff depuis `/admin/accounts/onboard`. Le compte est `managed` et `premium`. Supabase envoie l’invitation ; Resend ajoute un e-mail d’accompagnement si `RESEND_API_KEY` est défini.

### Staff

`amine@tivela.ma` est super admin. Le super admin invite un collaborateur et lui donne soit les droits super admin, soit un rôle construit avec des permissions : `listings.manage`, `agencies.verify`, `leads.manage`, `users.manage`, `analytics.view`, `billing.manage`, `content.manage`, `staff.manage`, `audit.view`. Chaque écriture admin est journalisée dans `admin_audit_log`.

## Pages marché

- `/marche` : vue d'ensemble, indicateurs, zones par ville.
- `/marche/{ville}` (casablanca, marrakech, rabat, tanger, agadir, dubai) : médianes au m² de tous les quartiers d'une ville, FAQ et `Place` en JSON-LD ; indexable seulement avec des données réelles.
- `/marche/{ville}/{quartier}` : guide de quartier, indexable seulement à partir de 20 points de données.
- L'assistant IA dispose d'un outil `getMarketPrices` : il cite les médianes Tivela en les présentant comme des estimations.

## Sécurité

- `/admin/*` et `/api/admin/*` exigent une session staff et la permission de la route.
- Les leads d’une agence ou d’un agent sont filtrés par `assigned_agency_id` / `assigned_user_id`.
- Le webhook WhatsApp refuse toute requête sans signature HMAC valide.
- `/api/admin/login`, `/api/chat`, `/api/advisor`, `/api/leads` et `/api/auth/profile` sont limités en débit.

## E-mails

`RESEND_API_KEY` et `NOTIFY_EMAIL` sont définis en production. Le SMTP Resend est actif dans Supabase Auth. Sans clé, bienvenue, alerte lead et invitation restent un no-op. Avec la clé :

- bienvenue après confirmation d’e-mail
- nouveau lead vers `NOTIFY_EMAIL` (bouton vers `/admin/leads`), puis vers l’agence ou l’agent affecté (bouton vers son espace)
- invitation agence, promoteur ou staff

Chaque e-mail est envoyé en texte brut et en HTML responsive (carte blanche sur fond ivoire, bouton encre) produit par `src/lib/email-template.ts` : une URL seule sur une ligne devient un bouton, les URL dans un paragraphe deviennent des liens.

## Données

Les prix et rendements sont indicatifs. Aucun RC, ICE ou capital social n’est inventé.
