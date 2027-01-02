# Continuité Tivela — notes pour le prochain agent

Dernière mise à jour : 2027-01-02. Source de vérité : `main`. Ce document complète le `README.md` (installation, scripts, variables) avec l'état réel, les décisions et les prochaines étapes. Aucune clé n'apparaît ici ni dans le dépôt.

## Comment travailler

1. `git pull --rebase origin main` avant chaque push. Attention : un `--rebase` simple linéarise les commits de fusion ; après une fusion, vérifier `git status` avant de pousser.
2. `npm run typecheck && npm run lint && npm test && npm run check:data && npm run build` — tout doit être vert. `npm run perf` (budget Lighthouse mobile) tourne aussi dans la CI ; en local il faut `CHROME_PATH` pointant sur un Chrome.
3. Pousser sur `main` déclenche le déploiement Vercel. Vérifier ensuite en production avec `curl -A "<User-Agent navigateur>"` (Cloudflare peut répondre 403 aux robots). Un 404 juste après un push = déploiement en cours.
4. Migrations : SQL idempotent dans `supabase/migrations/`, appliqué en production après le merge, puis renseigné dans `supabase_migrations.schema_migrations`. Prochaine libre : `0040`.
5. Ne jamais inventer de bien, prix, avis, adresse ou numéro. `npm run check:data` surveille les imports de données en dur ; relire chaque état vide.

## État au 2027-01-02

- Production stable sur `https://tivela.ma` (FR/EN/AR). Dernier déploiement vérifié : `e0a6451` (assistant consolidé et durci, langues, UX). Aucune PR ouverte, aucune branche de vérification restante.
- **PR #56 (assistant consolidé) est réunie dans `main` et fermée.** Aucune PR ouverte ne reste.
- Migrations `0001`–`0039` appliquées en production (vérifié dans `schema_migrations` et `information_schema`). `0037`/`0038` (champs catalogue, hotspots de plans, pièces/orientation) et `0039` (contexte de conversation) ont été appliquées le 2027-01-02 ; elles portaient une note « ne pas appliquer depuis l'agent » d'un agent précédent sans accès base, alors que le code déployé lisait déjà ces colonnes.
- **Catalogue public vide** : c'est voulu (aucune donnée inventée). Les sitemaps `listings` et `programmes` sont donc vides. Tout le pipeline est prêt : brochure PDF → catalogue IA (`/admin/catalog`), import CSV/Excel, flux XML/JSON, modération (`/admin/moderation`).
- **Blocage opérationnel** : le compte super admin `amine@tivela.ma` n'existe pas encore (table `pending_super_admins`). Sans lui, aucune soumission self-serve ne peut être modérée ; seules les organisations premium/managed vérifiées se publient automatiquement.

## Mesures (production, Lighthouse mobile, 4G lent, CPU ×4, WebGL logiciel)

| Page | LCP | CLS | Scripts | Perf / A11y / SEO |
|---|---|---|---|---|
| `/fr` | 1,10 s | 0,003 | 255 Ko | 82 / 100 / 100 |
| `/ar` | 1,25 s | 0,013 | 256 Ko | 70 / 100 / 100 |
| `/fr/programmes` | 1,85 s | 0,000 | 194 Ko | 73 / 100 / 92 |
| `/fr/investir` | 1,15 s | 0,000 | 173 Ko | 73 / 100 / 91 |
| `/fr/contact` | 1,11 s | 0,000 | 163 Ko | 72 / 100 / 100 |
| `/fr/carte` | 4,5–5,9 s | 0,06 | 454 Ko | 52 / 96 / 91 |

L'objectif LCP < 2,5 s est tenu sur 5 pages sur 6. La carte est mesurée en alerte seulement dans le budget : son élément LCP (champ de recherche du panneau) est retardé par le rendu WebGL logiciel du laboratoire, et le premier chargement tire ~1,5 Mo de tuiles vectorielles OpenFreeMap (zoom 14) + MapLibre (268 Ko). La carte attend déjà `requestIdleCallback` avant de se monter. Pistes : affiche statique servie avant la carte, zoom initial plus doux, style allégé. Sur appareil réel avec GPU, le LCP mesuré précédemment était ~1,1 s.

## Règles du patron (2027-01-02, après deux allers-retours sur l'accueil)

- **Ne jamais retirer** une fonctionnalité, un module ou des photos sans raison : améliorer, enrichir. Un accueil « trop simple » a été refusé autant qu'un accueil « trop chargé ».
- **Aucun emoji** dans l'interface (y compris dans les réponses de l'assistant : `withoutPictographs` dans `markdown.tsx`) ; icônes Lucide uniquement, rien de générique.
- **Barre mobile symétrique** : menu à gauche, logo centré, sélecteur de langue compact à droite (`Header.tsx`, `localeSelect`). La langue n'est plus étalée en trois boutons.
- **Richesse visuelle** : grandes photographies éditoriales (villes, marchés, outils, guides, professionnels), couleurs, cartes cliquables, module budget interactif, révélations douces au défilement (`Reveal`), cartes qui zooment au survol. La vidéo reste en hero.
- Photos des villes : Pexels (licence libre), pages notées dans `public/media/library/CREDITS.json`. Les photos éditoriales Unsplash déjà présentes illustrent des lieux, jamais un bien à vente.
- Mesures prod après enrichissement (`d9f1722`, `9de2d2d`) : `/fr` LCP 1,10 s, CLS 0,000, scripts 244 Ko (framer-motion pour les révélations), a11y 100, SEO 100. Carte des zones : `HomeZoneLeaflet` (points au zoom pays, étiquettes dès le zoom 11).
- Reste à faire : passer les autres pages au même niveau (collection, programmes, marché, contact) ; 3D sur la carte d'accueil via MapLibre chargé à la demande ; galerie plein écran sur les fiches.

## Accueil refait (2027-01-02, priorité n° 1 du patron)

Le patron détestait l'ancien accueil (carte qui vole toute seule sur 460 vh, swipe obligatoire, animations d'entrée, trop de modules sur téléphone). Nouvel accueil :

- **Hero** : vraie vidéo plein écran (son coupé, boucle) + message fort + une recherche unique + deux liens. L'affiche AVIF (16–29 Ko) est dans le HTML initial (LCP) ; la vidéo (0,2–1,1 Mo, portrait 720×1280 pour téléphone, paysage 1280×720 pour écran) ne se charge qu'après le premier rendu, et sur mobile seulement en Wi-Fi ou au premier geste. `prefers-reduced-motion` → affiche seule.
- **Sections** : deux marchés (fourchette des médianes publiées par pays), quatre accès, le neuf (état vide honnête), le conseiller, les villes, les professionnels. Aucune animation automatique, rien en position fixe. La page mobile passe de 16 946 px à ~7 000 px.
- **Clips d'usine** (`src/lib/home/hero-clips.ts`, fichiers dans `public/media/hero/`) : Hassan II · Casablanca (défaut), Burj Khalifa · Dubaï, Dubai Marina, villa avec piscine. Source Pexels, licence « free to use, attribution not required », page de chaque vidéo notée dans le manifeste. Encodage : `ffmpeg … -vf crop,scale=720:1280,fps=30 -crf 31 -profile:v main -pix_fmt yuv420p -an -movflags +faststart`.
- **Admin** : `/admin/content` (permission `content.manage`) active un clip en un clic ou envoie une vidéo Tivela (MP4/WebM ≤ 25 Mo, affiche capturée dans le navigateur) dans le bucket public `site-media`. Réglage dans `site_settings` (clé `home.hero` et `home.hero.library`), cache invalidé par `revalidateTag('site-settings')`.
- Anciens composants supprimés (FlightHero, FlightMap, HeroVideo et son placeholder Ken Burns, HomeArguments, HomeCitiesGuides, InsightsSplit, FeaturedCarousel, PersonaStrip, LaunchClose, HomeMarketMap). `flight-path.ts` reste : l'assistant l'utilise pour sa carte.
- Piège Tailwind : les opacités dynamiques (`via-[#0B141B]/72`) n'existent que par pas de 5 (`/70`), sinon la classe est ignorée sans erreur.
- **Pied de page** : colonnes rendues ouvertes (SEO, HTML serveur = client) puis repliées en accordéons après le montage sous 768 px (`FooterColumn`). Page d'accueil mobile : 4 601 px (contre 16 946 px avant).
- **Mesures prod après refonte** (Lighthouse mobile, 4G lent) : `/fr` LCP 1,07 s, CLS 0,000, scripts 184 Ko (−71 Ko), a11y 100, SEO 100 ; `/ar` LCP 1,06 s. Rien ne bouge au repos (comparaison de deux captures à 2 s d'écart : 0 pixel changé).
- **À vérifier quand le super admin existera** : le parcours complet de `/admin/content` (activation d'un clip, envoi d'une vidéo). L'API, la migration et les gardes sont en place et testés (typecheck, tests unitaires du résolveur), mais le clic en prod n'a pas pu être exercé sans compte admin.

## Vague UX et langues du 2027-01-02 (déployée, `e0a6451`)

- Langues : plus de chaînes françaises sur les pages EN/AR (`/marche`, sources IPAI, pied de page, hero, temps de lecture, bouton Golden Visa en arabe, nombres). Contrôle fait par extraction de texte sur 21 pages ; le RTL est propre (propriétés logiques partout).
- Lanceur du conseiller : la suggestion contextuelle et le bouton partagent un seul ancrage (plus de chevauchement sur `/golden-visa` et les pages zone) ; le bloc s'écarte pendant le défilement vers le bas et quand le menu plein écran est ouvert ; Échap ferme le menu.
- Assistant : les titres `###` du modèle sont rendus (plus de markdown brut) ; plus d'erreur d'hydratation sur `/conseiller` (le budget mémorisé est lu après le montage).
- Cibles tactiles ≥ 44 px sur les liens signalés (FAQ contact, connexion, index investir, puces collection, carte).
- `/programmes` : voile de contraste sur le hero. Accueil : le CTA fixe s'efface dès que le hero décolle. `/carte` : une zone mémorisée entraîne son hub et sa région, sans écraser une zone ou une ville explicites de l'URL.
- Reste à faire (audit UX du 2027-01-02) : cohérence du format des montants sur tout le site (un seul `Intl.NumberFormat`), fond vide pendant le vol Casablanca → Dubaï du hero, LCP de la carte.

### Vérifier quand le bac à sable manque de mémoire

Si `next build` est tué (exit 137) alors que typecheck, lint et tests passent, pousser les commits sur une branche temporaire (`git push origin main:refs/heads/verify/<date>`), attendre la CI GitHub (typecheck, lint, tests, build, budget Lighthouse, ~4 min), puis avancer `main` en fast-forward et supprimer la branche.

## Sécurité (durcissement du 2027-01-02, assistant)

- Le chemin de page envoyé par le client est reconstruit à partir de segments « slug » uniquement avant d'entrer dans le prompt système (`page-context.ts`).
- Les actions des cartes (`data-action`) sont validées par zod et bornées côté serveur (`actions.ts`, `api/assistant/route.ts`).
- `consent: true` est exigé par la route d'action pour un lead ou une visite (case cochée sur la carte). Sur le web, le modèle ne réserve ni ne crée de lead lui-même ; WhatsApp conserve ces outils (pas de cartes, contact donné dans la conversation).
- `listVisitSlots` renvoie `[]` pour une annonce inconnue et n'expose plus l'identifiant des agents.
- Aucun budget par défaut n'est inventé sur la carte budget → m².

## Ce qui dépend du propriétaire

1. Créer le compte super admin : inscription sur `https://tivela.ma/fr/signup` avec `amine@tivela.ma` (promotion automatique à la première inscription).
2. Apporter les premières agences, promoteurs, brochures PDF, photos, plans, vidéos drone.
3. Fournir `NEXT_PUBLIC_WHATSAPP_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, adresse et horaires (jamais inventer).
4. Compte WhatsApp Business (Meta) pour le canal ; Stripe/CMI pour `PAYMENTS_ENABLED`.
5. Supabase : protection mots de passe fuités (HaveIBeenPwned), avis advisors (extension `vector` dans `extensions` — fait par 0028), supprimer l'ancienne `RESEND_API_KEY` preview-only dans Vercel.
6. Les jetons d'accès (GitHub, Supabase, Resend, Vercel) ont été partagés en clair dans la conversation du 2027-01-02 : à révoquer et régénérer après cette session. Le jeton Vercel fourni ne voit pas le projet `tivela-immobilier` (seulement `harch-atelier`) : redonner un jeton avec accès au projet pour piloter les déploiements par l'API.

## Idées suivantes

- Application mobile native (PWA déjà en place), alertes WhatsApp, rapports presse, Google Ads MRE. Vraies vidéos drone : à envoyer depuis `/admin/content`.
- Abu Dhabi, Ras Al Khaimah, Charjah comme marchés catalogue.
- Budget de performance : relever `perf` (score) sur `/ar` et `/fr/carte` une fois le matériel de CI plus stable.
