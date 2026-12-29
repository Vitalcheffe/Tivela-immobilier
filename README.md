# TIVELA IMMOBILIER

> **Plateforme immobilière ultra-luxe & studio de commercialisation augmenté à l'IA — Casablanca ↔ Dubaï.**
> Next.js 15 · TypeScript strict · Tailwind · Framer Motion · Lenis · Leaflet · Supabase · next-intl (FR/EN/AR + RTL)

[![Build](https://img.shields.io/badge/build-passing-b89b5e)]() [![TypeScript](https://img.shields.io/badge/TypeScript-strict-141416)]() [![i18n](https://img.shields.io/badge/i18n-FR%20·%20EN%20·%20AR-141416)]()

---

## Les deux moteurs du business

| Moteur | Route publique | Ce que ça fait |
|---|---|---|
| **1 — Studio IA de commercialisation** | `/studio` + `/preview/[slug]?token=…` | Montre instantanément à un promoteur ce que Tivela ferait pour son programme : expérience web 4K en 14 jours, concierge IA trilingue 24/7, qualification d'acheteurs MRE/Europe/Golfe, dashboard leads scorés 0–100. |
| **2 — Collection privée** | `/collection` + `/collection/[slug]` | Vitrine interactive ultra-premium de programmes off-plan et biens d'exception Casa ↔ Dubaï : convertisseur de devises live, simulateur de rendement & plan de paiement, carte dark luxury, WhatsApp concierge. |

> ⚠️ **Intégrité des données** : les promoteurs, programmes, prix et échéanciers présentés sont un **jeu de démonstration remplaçable** (marqués `is_demo`). Aucune forme juridique, aucun chiffre de ventes passées, aucune donnée contractuelle inventés. Les indicateurs du Baromètre sont structurés autour des référentiels publics **DLD / Dubai Pulse** (Dubaï) et **Bank Al-Maghrib / ANCFCC — IPAI** (Maroc).

## Démarrage rapide (zéro clé requise)

Le site fonctionne **immédiatement en mode démonstration** — base de données locale intégrée, concierge moteur de secours, devises avec taux de repli :

```bash
npm install
npm run dev          # http://localhost:3000 → /fr | /en | /ar
```

Vérifications qualité :

```bash
npm run typecheck    # zéro erreur
npm run lint         # zéro erreur
npm run build        # 103 pages statiques générées
```

## Stack

- **Next.js 15** (App Router, React 19, Server Actions, TypeScript strict)
- **Tailwind CSS** — design system « Quiet Luxury Architectural » (Obsidienne `#0A0A0B`, Charbon `#141416`, Albâtre `#F6F4EF`, Pierre Calcaire `#E8E3D9`, Laiton `#B89B5E`)
- **Framer Motion + Lenis** — micro-interactions 60 fps, smooth scroll éditorial, `prefers-reduced-motion` respecté
- **next-intl** — FR / EN / AR avec **RTL natif** et polices dédiées (Amiri, Noto Kufi Arabic)
- **Leaflet** — carte interactive au style dark luxury (tiles filtrées CSS, marqueurs maison)
- **Supabase** — PostgreSQL + pgvector + Auth + Storage (optionnel, repli local automatique)
- **LLM configurable** — OpenAI / Anthropic / xAI, avec moteur de qualification multilingue de secours sans aucune clé
- **WhatsApp Business Cloud API** — webhook prêt (`/api/whatsapp/webhook`), vérification HMAC
- **Resend** — alertes email équipe à chaque lead qualifié

## Structure

```
src/
├── app/
│   ├── (site)/[locale]/            # Homepage, /collection, /collection/[slug], /marche,
│   │                              # /marche/[city]/[neighborhood], /studio, /contact — i18n + RTL
│   ├── admin/                     # Dashboard : overview, leads (CRM), programmes,
│   │                              # conversations IA, Chevaux de Troie (noindex)
│   ├── preview/[slug]/            # Pages « Cheval de Troie » — token requis, noindex
│   └── api/
│       ├── chat/                  # Concierge IA (LLM + fallback, scoring, saveLead)
│       ├── leads/                 # Formulaires RDV / brochure / contact
│       ├── rates/                  # Devises temps réel MAD/AED/EUR/USD (cache 1h)
│       ├── whatsapp/webhook/       # Meta Cloud API (GET verify + POST messages)
│       └── admin/leads/            # PATCH statut pipeline (clé service)
├── components/                    # Hero, cartes, carte Leaflet, simulateur, concierge…
├── i18n/                           # routing FR/EN/AR, navigation typée
├── lib/
│   ├── data/                      # Couche d'accès : Supabase → repli seed local
│   ├── chat-engine.ts             # Détection langue, signaux, LLM, fallback trilingue
│   ├── lead-score.ts              # Lead Score 0–100 (pondérations documentées)
│   ├── currency.ts                # Conversion MAD/AED/EUR/USD + formatage tabular-nums
│   └── seo.ts                     # Metadata, hreflang, JSON-LD (RealEstateAgent, Residence, Offer, Breadcrumb)
messages/                          # fr.json · en.json · ar.json
supabase/migrations/               # 0001_schema.sql — tables, contraintes, RLS, pgvector
scripts/                           # seed.ts (Supabase) · ingest-media.ts (Unsplash/Pexels)
public/media/library/              # Banque photos auto-hébergée (58 visuels curatés)
src/fonts/                         # Polices self-hostées (Cormorant, Jakarta, Amiri, Kufi)
```

## Configuration Supabase (bascule automatique)

1. Créez un projet sur [supabase.com](https://supabase.com).
2. SQL Editor → exécutez **`supabase/migrations/0001_schema.sql`** (tables, contraintes, RLS, index pgvector).
3. Renseignez le `.env.local` (voir `.env.example`) :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...   # seed + pages preview — jamais côté client
   ```
4. Chargez le jeu de démonstration :
   ```bash
   npm run seed      # 6 promoteurs, 13 quartiers, 13 programmes, 11 indicateurs,
                     # 2 démos Trojan, 6 leads, 2 conversations
   ```

Dès que `NEXT_PUBLIC_SUPABASE_URL` est détecté, **tout le site lit la base réelle** — remplacer un programme de démo devient un simple `update properties set … where slug = 'anfa-celeste'`.

### RLS en résumé

- Lecture publique : `developers`, `neighborhoods`, `properties`, `market_snapshots`.
- Insertion anonyme : `leads`, `ai_conversations` (jamais de lecture anon).
- `trojan_demos` : accessible uniquement via la clé service (les tokens restent privés).
- Storage : créez le bucket privé `tivela-media` pour vos rendus IA 4K (instruction en fin de migration).

## Concierge IA

- **Avec clé** (`OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `XAI_API_KEY`) : réponses générées, augmentées par la **vraie base** `properties` + `neighborhoods` (aucune invention possible).
- **Sans clé** : moteur de qualification déterministe FR/EN/AR — détecte budget + devise, horizon, profil (MRE / Golfe / Europe / investisseur / résident), ville, contact.
- **Lead Score 0–100** : budget (25) + horizon (15) + profil (10) + adéquation ville (10) + bien ciblé (10) + coordonnées (15) + engagement (10) + devise (5). Sauvegarde Supabase + alerte Resend dès 25 points.

### WhatsApp Business Cloud API

1. Meta Developer Portal → app WhatsApp → webhook : `https://immo.tivela.ma/api/whatsapp/webhook`
2. Verify token : `WHATSAPP_VERIFY_TOKEN` (même valeur dans Meta et `.env`).
3. `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_ID` pour l'envoi des réponses ; `WHATSAPP_APP_SECRET` active la vérification de signature `X-Hub-Signature-256`.

## Devises temps réel

`/api/rates` — pivot USD, cache 1 h : ExchangeRate-API (si `EXCHANGE_RATE_API_KEY`) → `open.er-api.com` (gratuit) → taux de repli statiques. Tous les prix, simulateurs et filtres du site convertissent instantanément MAD / AED / EUR / USD (chiffres tabulaires).

## Médias

- Banque actuelle : **58 visuels d'architecture curatés**, auto-hébergés dans `public/media/library/` (validation HTTP 200, optimisation 1440px/q70, ~12 Mo).
- `npm run media:ingest` (avec `UNSPLASH_ACCESS_KEY` ou `PEXELS_API_KEY`) : re-télécharge des visuels haute intention (*minimalist luxury concrete villa infinity pool twilight*, *dubai luxury penthouse skyline floor to ceiling glass*…) avec cache et validation.
- Production : remplacez par vos rendus IA 4K et films architecturaux (bucket Supabase Storage `tivela-media`) — les galeries se pilotent depuis le champ `gallery` (JSONB) de `properties`.

## SEO & GEO (moteurs IA)

- `sitemap.xml` dynamique (toutes les routes × 3 langues, `alternates.languages`).
- `robots.txt` (admin/preview/api exclus) + **`llms.txt`** à la racine pour les moteurs génératifs.
- JSON-LD : `RealEstateAgent`, `Residence` + `Offer`, `BreadcrumbList`.
- `hreflang` FR/EN/AR + OpenGraph dynamique par programme.
- Pages quartiers `/marche/[city]/[neighborhood]` calibrées haute intention (*Villas de luxe Bouskoura*, *Investir off-plan Dubaï depuis le Maroc*, *Penthouse Casa Anfa*…).

## Dashboard `/admin`

- **Overview** : leads, scores, conversations, programmes, démos.
- **Leads** : tri par `lead_score`, filtres, changement de statut (Nouveau → Qualifié → Visite → Closé) via `PATCH /api/admin/leads`, **export CSV** filtré.
- **Programmes** : vue CRUD (écriture via Supabase/SQL).
- **Conversations** : lecture complète web + WhatsApp.
- **Chevaux de Troie** : liens privés prêts à présenter sur iPad.

> `NEXT_PUBLIC_ADMIN_DEMO=true` (défaut) ouvre `/admin` en lecture démo. Pour la production : auth Supabase + middleware de protection (à brancher sur `@supabase/ssr`).

## Déploiement Vercel

```bash
npm i -g vercel
vercel                # import du repo, framework Next.js détecté
```

1. Variables d'environnement : copiez `.env.example` → Settings → Environment Variables (au minimum `NEXT_PUBLIC_SITE_URL`).
2. Domaine : le domaine `tivela.ma` reste dédié à l'autre projet — pointez un sous-domaine (`immo.tivela.ma` : CNAME → `cname.vercel-dns.com`) ou un domaine dédié.
3. `vercel --prod`.

## Démos « Cheval de Troie » livrées

| Promoteur (démo) | Lien privé |
|---|---|
| Atlas Horizon Development | `/preview/atlas-horizon?token=TIVELA-AH-2026` |
| Meridian Gulf Properties | `/preview/meridian-gulf?token=TIVELA-MG-2026` |

Nouvelles démos : une ligne dans `trojan_demos` (slug, token, promoteur, projet, couleur d'accent, `property_slug`) — la page est immédiatement disponible, noindex, token requis.

---

© Tivela Immobilier — construit avec exigence, à Casablanca ↔ Dubaï.
