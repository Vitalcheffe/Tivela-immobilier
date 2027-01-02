# Conseiller Tivela

Audit du 2027-01-01, puis conception livrée sur la branche de travail.

## Audit

### Modèle et appel

- Le site public charge le conseiller au clic (`DeferredChrome` → `TivelaAdvisor`). Le bouton reste dans le chrome différé.
- Le protocole v2 utilise AI SDK (`ai`, `@ai-sdk/react`) et `streamText` vers `/api/assistant`.
- Le modèle est une chaîne Gateway : `ASSISTANT_LLM_MODEL` ou `CATALOG_LLM_MODEL` ou `openai/gpt-4o-mini`.
- `gatewayAvailable()` accepte `AI_GATEWAY_API_KEY`, `VERCEL_OIDC_TOKEN`, `VERCEL` ou `OPENAI_API_KEY`. Les clés restent côté serveur.
- Repli : `runConcierge` déterministe si la passerelle manque ou si le flux échoue.
- L’ancien `/api/advisor` déterministe existe encore pour d’anciens clients. Le widget public parle à `/api/assistant`.

### Prompt, outils, UI

- Prompt : honnêteté, cartes génératives, quiz, contact. Il parlait encore de « Maroc et Dubaï ».
- Outils déjà présents : `searchListings`, `searchProgrammes`, `getMarketPrices`, `simulatePurchase`, `checkEligibility`, visites, `createQualifiedLead`, quiz, contact, guide, estimation, comparaison.
- Cartes : listings, programmes, prix, financement, visa simulateur, visites, quiz, contact.
- Manquaient : barème de frais partagé, FX sourcé, lots et échéancier, IPAI + provenance, parcours diaspora, guides, carte réelle, budget→m², checklist, score, WhatsApp.

### Persistance, débit, coûts

- Tours enregistrés dans `ai_conversations` (insert à chaque tour).
- Journaux `assistant_logs`.
- Débit : 20 tours / 10 min / IP sur `/api/assistant`, 12 actions / 10 min sur `/api/assistant/action`.
- `maxDuration` 30 s, `maxOutputTokens` 1200, 6 pas d’outils.
- Coût maîtrisé par le lazy-load, le plafond de tokens et le repli sans modèle.

### Échecs, accessibilité, RTL

- 429, JSON invalide, injection, passerelle absente : réponses de repli.
- Drawer `role="dialog"`, Escape, `dir` selon la locale, bouton d’envoi miroir en arabe.
- Focus initial et consentement contact étaient incomplets.

### Langues

- Détection FR/EN/AR et darija en entrée. Réponse darija demandée au modèle.
- Le prompt de langue suit le dernier message utilisateur.

## Nouvelle conception

1. Chaque chiffre sort d’un outil branché sur les données Tivela : `market_zones` (médiane, n, rendement, source, fenêtre), IPAI BAM–ANCFCC, barème `acquisitionQuote`, FX (`loadFxSnapshot`), catalogue publié, lots, Golden Visa ICP, diaspora, guides.
2. Donnée absente : le dire. Catalogue vide : le dire et proposer une alerte.
3. Cartes : zone, budget→m² Maroc/EAU, reçu de frais, échéancier, lots, carte Leaflet réelle, comparaison, checklist, score, WhatsApp.
4. Qualification naturelle, score `computeLeadScore`, lead `source=assistant` avec résumé, WhatsApp `NEXT_PUBLIC_WHATSAPP_PHONE`, visites `visit_bookings`. Consentement obligatoire sur la fiche contact.
5. Le client envoie le chemin et l’intention `tivela-visitor-intent`. Le serveur n’accepte que des identifiants. Suggestions dismissibles sur zone, programme, lot, Golden Visa, diaspora.
6. FR/EN/AR, darija comprise, RTL.
7. Injection, refus de certitude juridique, débit par IP, streaming, repli, evals `npm run eval:advisor` (≥ 40 conversations).
8. Admin : transcriptions, outils, résumé. Agents : notes/résumé sur le lead assigné.

## Migrations

- `0039_advisor_conversation_context.sql` : `page_path` et `summary` sur `ai_conversations`. Additive. Non appliquée en production par cet agent.

## Surface produit

- Marque animée (repos, réflexion, flux, lecture).
- Lanceur flottant, suggestion contextuelle, panneau latéral desktop, feuille plein écran mobile.
- Pages `/fr/conseiller`, `/ar/conseiller`, `/en/advisor`.
- Mémoire locale de conversation, puces dérivées de la page, pastilles de source, lecture vocale optionnelle via l’API du navigateur.

## Variables

- `ASSISTANT_LLM_MODEL` (Gateway)
- `AI_GATEWAY_API_KEY` ou OIDC Vercel
- `NEXT_PUBLIC_WHATSAPP_PHONE`
- `EXCHANGE_RATE_API_KEY` (optionnel)
- `NEXT_PUBLIC_CARTO_API_KEY` (optionnel, sinon tuiles Esri)
- Supabase service role pour leads, conversations, débit durable
