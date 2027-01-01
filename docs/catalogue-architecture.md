# Catalogue Tivela — architecture de l’information et plan des pages

Corridor : Maroc ↔ sept émirats des EAU. Devise de lecture : MAD / AED / EUR. Langues : FR, EN, AR (`localePrefix: always`, RTL en arabe).

Le catalogue est la surface de revenu. Les commissions viennent surtout de l’off-plan et du luxe. Chaque page publique est alimentée uniquement par des lignes publiées (`is_demo = false`) saisies par un promoteur, un agent ou une agence. Aucun stock n’est inventé.

Les landings SEO (`/investir`, `/invest`, `/off-plan/[city]`, `/luxe`, `/comparer`, pages communauté) sont des portes d’entrée. Ce document les relie ; leurs templates restent hors de ce chantier.

---

## 1. Objets du catalogue

| Objet | Table | Page canonique | Rôle |
|---|---|---|---|
| Annonce revente / luxe / location | `properties` | `/{locale}/collection/[slug]` | Un bien, un mandat, un prix |
| Programme off-plan | `developer_projects` | `/{locale}/programmes/[slug]` | Un projet, un plan de paiement, un chantier |
| Lot | `programme_lots` | `/{locale}/programmes/[slug]/lots/[lot]` | Une unité vendable dans un programme |
| Promoteur | `developers` + programmes publiés | `/{locale}/promoteurs/[slug]` | Marque, track record saisi, programmes |
| Agence | `agencies` | `/{locale}/agences/[slug]` | Mandats et équipe vérifiés |
| Zone de marché | `market_zones` | `/{locale}/marche/[city]/[zone]` | Médiane / m², rendement, source |
| Mini-site promoteur | `developer_projects` | `/{locale}/p/[slug]` | Même stock, chrome marque |

Un programme n’est pas une annonce. Une annonce off-plan dans `/collection` reste un bien isolé. Le programme porte le masterplan, la grille de lots, l’échéancier et le chantier.

---

## 2. Portes d’entrée

| Intention | Route | Données |
|---|---|---|
| Recherche texte | `/{locale}/collection?q=` | `properties` publiés ; SearchAction JSON-LD |
| Carte des prix | `/{locale}/carte` | `market_zones`, chaleur des annonces |
| Collection | `/{locale}/collection` | Filtres, carte, recherches enregistrées, comparaison |
| Acheter par ville / type | `/{locale}/acheter`, `/acheter/[city]`, `/acheter/[city]/[type]` | Médianes de zone, liens catalogue |
| Off-plan ville (SEO) | `/{locale}/off-plan/[city]` | Programmes publiés de la ville — template parallèle |
| Index programmes | `/{locale}/programmes` | Filtres, tri, carte Leaflet, états vides |
| Investir / luxe / comparer (SEO) | `/investir`, `/invest`, `/luxe`, `/comparer` | Landings parallèles ; le catalogue y pointe |
| Guides de zone | `/{locale}/marche/[city]/[zone]` | Médiane, POI, programmes liés |
| Par promoteur | `/{locale}/promoteurs/[slug]` | Programmes publiés de ce slug |
| Par agence | `/{locale}/agences/[slug]` | Annonces du mandat |
| Mini-site | `/{locale}/p/[slug]` | Si `minisite_enabled` |

Navigation produit : Collection, Programmes, Carte, Agences. Pied de page : guides marché, pour promoteurs, investir.

---

## 3. Index programmes — filtres, tri, carte

Route : `/{locale}/programmes`

Filtres (query string, partageables) :

- `market` : `all` \| `MA` \| `AE`
- `city` : slug ville (Casablanca, Marrakech, Rabat, Tanger, Agadir, Bouskoura, Dubaï, Abu Dhabi, Charjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujaïrah)
- `zone` : quartier / communauté
- `developer` : slug promoteur
- `status` : launching, selling, sold_out, delivered
- `type` : appartement, villa, penthouse, mixte — dérivé des typologies saisies
- `budget` : plafond dans la devise du programme, converti à l’affichage
- `intent` : résidence, investissement, Golden Visa (ticket ≥ 2 M AED, indicatif)
- `q` : titre, promoteur, ville, zone
- `sort` : `newest` \| `price_asc` \| `price_desc` \| `delivery` \| `availability`
- `view` : `grid` \| `split` (liste + carte)

Carte : Leaflet, tuiles réelles, GPS WGS84. Hub Maroc ou EAU, jamais une carte monde. Clic marqueur → carte programme.

État vide catalogue (0 programme publié) :

- Médiane de zone réelle (`market_zones`) avec pastille source
- CTA alerte (`/marche` ou recherche enregistrée)
- CTA « Publier un programme » vers `/pour-promoteurs` et `/workspace/promoteur`
- Liens vers `/acheter`, `/off-plan/[city]`, `/investir`

État vide de filtre : réinitialiser, sans inventer de résultats.

---

## 4. Page programme — `/{locale}/programmes/[slug]`

Surface principale. SSR depuis la base. L’îlot immersif hydrate les interactions (galerie, masterplan, grille, calculateur).

### 4.1 Sections (ordre de lecture)

1. **Hero cinématique** — galerie, vidéo drone / HLS, poster, embed 3D / visite virtuelle si URL autorisée (Matterport, Kuula, etc.).
2. **Faits clés** — promoteur (lien fiche), livraison, statut, prix de départ, prix / m² vs médiane live de `market_zones` avec pastille source. Écart en % si surface et prix existent.
3. **Masterplan** — planches `programme_plan_sheets` kind=`masterplan`. Hotspots bâtiments / phases (`programme_plan_hotspots`) cliquables → planche d’étage ou ancre lots. Polygones de lots (`programme_plan_zones`) colorés par statut.
4. **Typologies** — `unit_types` + plans d’étage. Sélecteurs : chambres, orientation, surface, vue. Le plan affiché est celui du lot ou de la typologie saisie.
5. **Grille de disponibilité** — étage × stack. Couleur = statut ; intensité = prix. Clic → fiche lot (plan + échéancier) et lien page lot.
6. **Calculateur de paiement** — acompte, échéances, livraison, post-livraison. Affichage MAD / AED / EUR via `/api/rates`. Coût d’acquisition : barème partagé `moroccoAcquisitionQuote` / `uaeAcquisitionQuote` (notaire / DLD / ADM). Indicatif.
7. **Chantier** — `programme_progress_updates` datés, photos, `progress_pct`. Jalons `milestones`. Escrow / RERA / titre / permis uniquement s’ils sont saisis.
8. **Quartier** — carte 3D / Leaflet au GPS du programme. Temps de trajet étiquetés comme rayon (km) tant qu’il n’y a pas d’isochrones. Écoles / transport depuis `neighborhood_poi_cache` si la ligne existe ; sinon `/api/nearby`.
9. **Rendement** — `gross_yield_pct` de la zone, jamais un rendement inventé du programme. Libellé indicatif.
10. **Documents** — brochure, SPA type, permis. Titres publics ; fichiers derrière capture de lead (`programme_documents.gated`).
11. **Promoteur** — nom, slug, texte et track record uniquement s’ils existent en base.
12. **FAQ** — `developer_projects.faq` saisie ; sinon deux questions institutionnelles (prix indicatifs, nom promoteur).
13. **Comparaison** — autres programmes publiés même ville ou même marché, max 3.
14. **CTA** — réserver un lot, visite vidéo (`/api/leads` source `rdv`), WhatsApp, alerte prix / disponibilité (`programme_watchers`).

Mobile : barre sticky (prix de départ, réserver, WhatsApp) au-dessus de la nav basse.

Motion : opacité / translation courtes, `prefers-reduced-motion` respecté. Identité ivoire / encre, logo Tivela d’origine. Peu de texte d’aide.

### 4.2 Données supply requises

| Bloc | Champs / tables |
|---|---|
| Identité | titres et descriptions FR/EN/AR, slug, ville, zone, pays, GPS, adresse |
| Commerce | `price_from_*`, `currency`, `delivery_quarter`, `handover_date`, `status`, `units_*` |
| Médias | `cover_src`, `gallery`, `programme_media`, `hero_video_*` |
| Plans | `programme_plan_sheets`, `programme_plan_zones`, `programme_plan_hotspots`, `floor_plans` |
| Lots | `programme_lots` : code, statut, surface, prix, chambres, orientation, étage, stack, vue, plan |
| Paiement | `payment_plan` localisé `{label_fr,label_en,label_ar,pct}` somme 100 |
| Chantier | `programme_progress_updates`, `milestones`, `progress_pct` |
| Légal | `escrow_account`, `rera_permit`, `oqood_ref`, `title_reference`, `building_permit` |
| Docs | `programme_documents` |
| FAQ / amenities | `faq`, `amenities_*` |
| Marque | `developer_name`, `developer_slug`, logo, mini-site |

Publication : `publication_state = published`, `status` in launching / selling / sold_out / delivered, `is_demo = false`.

---

## 5. Page lot — `/{locale}/programmes/[slug]/lots/[lot]`

`[lot]` = `programme_lots.code` (unique par programme).

Contenu : plan du lot, surface, chambres, orientation, vue, étage, stack, prix, prix / m² vs médiane zone, statut live, échéancier lié au plan du programme, coût d’acquisition, CTA réserver / WhatsApp / visite, retour programme.

404 si le programme n’est pas publié ou si le code n’existe pas.

Indexation : oui si le programme est indexable. Canonical locale. JSON-LD `Apartment` ou `Product` + offre.

---

## 6. Page annonce — `/{locale}/collection/[slug]`

Même exigence de lecture que le programme, pour la revente et le luxe :

- Galerie, faits (surface, chambres, prix, prix / m² vs médiane zone + source)
- Dossier transaction, coût d’acquisition barème
- Estimate, carte réelle, POI
- Rendement zone si `estimated_yield` absent
- Visite, WhatsApp, favori, partage
- Biens similaires même ville
- Barre sticky mobile

Données : `properties` publié, quartier, zone, POI.

---

## 7. Page promoteur — `/{locale}/promoteurs/[slug]`

Agrège les `developer_projects` publiés dont `developer_slug` correspond, plus la ligne `developers` si elle existe.

Affiche uniquement : nom, ville, pays, description, logo de programme, liste des programmes, compteurs (programmes publiés, lots disponibles sommés). Pas de chiffre d’affaires, pas de note, pas de label inventé.

État vide : aucun programme publié pour ce slug → 404.

Annuaire : pas d’index `/promoteurs` tant qu’aucun promoteur n’a de programme publié. Les cartes programme pointent vers la fiche.

---

## 8. Page agence

Déjà en place : `/{locale}/agences`, `/{locale}/agences/[slug]`. Le catalogue y renvoie depuis une annonce mandatée. Pas de changement de template ici.

---

## 9. Recherches enregistrées, alertes, comparaison

| Mécanisme | Surface | Stockage |
|---|---|---|
| Recherche enregistrée | `/collection`, workspace acheteur | `saved_searches` (existant) |
| Alerte programme | page programme | `programme_watchers` (email / téléphone) |
| Alerte zone | état vide, `/marche` | lead + recherche |
| Comparer annonces | `/collection/comparer?ids=` | query, max 3 |
| Comparer programmes | page programme + `/comparer` (landing parallèle) | query `?ids=` slugs programmes |

Les alertes n’envoient rien tant que le canal mail / WhatsApp n’est pas configuré ; la capture reste enregistrée.

---

## 10. Schéma d’URL FR / EN / AR

Préfixe locale obligatoire.

| FR | EN | AR |
|---|---|---|
| `/fr/programmes` | `/en/programmes` | `/ar/programmes` |
| `/fr/programmes/[slug]` | `/en/programmes/[slug]` | `/ar/programmes/[slug]` |
| `/fr/programmes/[slug]/lots/[lot]` | idem | idem |
| `/fr/promoteurs/[slug]` | `/en/promoteurs/[slug]` | `/ar/promoteurs/[slug]` |
| `/fr/collection/[slug]` | idem | idem |
| `/fr/p/[slug]` | idem | idem |

Les slugs restent latins (identifiants stables). Les titres localisés vivent dans les métadonnées et le H1. `hreflang` : fr, en, ar, x-default → français. Canonical = URL de la locale.

Ancien `/neuf` → `/programmes` (301).

Query de filtre : mêmes clés dans les trois langues (`city`, `status`, `sort`…).

---

## 11. SEO et indexation

- `buildMetadata()` sur chaque page catalogue
- JSON-LD : `RealEstateListing` programme, `BreadcrumbList`, FAQ si questions saisies
- Sitemap `programmes` : programmes publiés + mini-sites + pages lot + fiches promoteur
- `noindex` : workspace, preview fixture, brouillons, `/p` si mini-site désactivé
- Pages lot : indexables seulement si le programme l’est
- Fixture de test : `noindex`, jamais en production
- Prix, rendements, délais : indicatifs dans le copy et le JSON-LD
- Pas d’identifiant légal inventé (RC, ICE, RERA) — affiché seulement si saisi

---

## 12. États vides

Règle : vendre le marché réel, pas un faux stock.

| Surface | Si vide |
|---|---|
| `/programmes` | Médiane zone, alerte, CTA promoteur, liens hubs |
| `/programmes/[slug]` | 404 |
| `/collection` | Médiane, alerte, publier un bien |
| `/collection/[slug]` | 404 |
| `/promoteurs/[slug]` | 404 |
| Section interne (pas de masterplan, pas de lots) | La section est omise. Pas de placeholder illustré |

Production actuelle : 0 annonce, 0 programme, 0 agence. Les index montrent l’état vide honnête.

---

## 13. Fixture de test

Flag : `TIVELA_CATALOGUE_FIXTURE=1`.

- Coupé si `VERCEL_ENV=production`
- Coupé si le flag est absent
- Slugs `fixture-*`, bandeau visible « Fixture de test »
- Sert le rendu local / preview pour captures 1440 et 390, FR et AR
- `npm run check:data` reste vert : pas d’import seed dans le runtime catalogue public hors du module fixture gardé

Le catalogue d’exemple `next dev` existant (`exemple-*`) reste distinct et déjà coupé en preview / production.

---

## 14. Côté promoteur / agent

Workspace `/{locale}/workspace/promoteur` :

- Fiche : textes FR/EN/AR, GPS, amenities, typologies, plan de paiement, FAQ, escrow / RERA / titre / permis, dates
- Médias : galerie, drone, 360, visite 3D, logo
- Masterplan : upload, polygones lots, hotspots bâtiments / phases
- Lots : saisie unitaire + import CSV (`code,status,surface,price,bedrooms,orientation,floor,stack,view,typology`)
- Chantier : date, %, notes FR/EN/AR, photos
- Documents : PDF typés (brochure, plans, contrat, permis)
- Validation Zod côté API
- Aperçu live : `/{locale}/workspace/promoteur/apercu/[id]` (auth promoteur, `noindex`) qui rend la page publique avec le brouillon

Agents / agences : annonces via leur desk. Ingestion brochure programme : desk catalogue agence. L’édition immersive reste au rôle promoteur.

---

## 15. Migrations additives (non appliquées en production par ce chantier)

Voir `supabase/migrations/0037_catalogue_programme_fields.sql` :

- Colonnes programme : FAQ, escrow, RERA, Oqood, titre, permis, date de livraison, slug promoteur
- Colonnes lot : stack, vue, salles de bain, id typologie
- Table `programme_plan_hotspots` + RLS lecture publique des programmes publiés
- Élargissement `programme_documents.kind` pour `permit`
- Colonnes `developers` : description FR/EN/AR, site, logo — lecture publique `is_demo = false`

RLS activé. Écriture `service_role` / propriétaire via API workspace.

---

## 16. Ce que chaque page lit côté supply

| Page | Lecture |
|---|---|
| Index programmes | `developer_projects` publiés, `market_zones` |
| Programme | projet + lots + plans + hotspots + médias + chantier + docs (titres) + zone + POI cache + autres programmes |
| Lot | projet + lot + plan de paiement + zone |
| Collection | `properties` publiés, zones, quartiers |
| Annonce | property + zone + POI + similaires |
| Promoteur | `developers` + projets publiés du slug |
| Agence | `agencies` vérifiées |
| Carte | zones + GPS programmes / annonces |

Si une table enfant est absente (migration pas encore appliquée), la page omet le bloc. Elle n’invente pas de lots ni de photos.
