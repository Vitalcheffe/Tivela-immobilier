---
name: tivela-seo-geo
description: Morocco ↔ full UAE SEO and GEO checklist for Tivela. Use when editing metadata, JSON-LD, llms.txt, robots, sitemap-related copy, or public routes.
---

# Tivela SEO / GEO

Public corridor is **Morocco ↔ United Arab Emirates**, never Dubai-only.

## Coverage to name

- Morocco: Casablanca, Bouskoura, Marrakech, Rabat, Tanger, Agadir
- UAE: all seven emirates — Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah
- Market guides: derive the zone count from data (currently 62 sourced zones: 47 Morocco + 15 UAE). Keep every live `/marche/{city}/{zone}` URL working.
- Product routes: `/programmes`, `/simulateur`, `/carte`, `/agences`, `/vendre-express`, `/tarifs`

## Canonicals and hreflang

- `metadataBase`: `process.env.NEXT_PUBLIC_SITE_URL` or `https://tivela.ma`
- Every indexable page uses `buildMetadata()` from `src/lib/seo.ts`
- `alternates.canonical` is the locale URL
- `alternates.languages`: `fr`, `en`, `ar`, `x-default` → French
- Locale prefix is always present (`/fr`, `/en`, `/ar`)

## Structured data

On the locale shell, emit:

- `Organization` + `RealEstateAgent` with `areaServed` listing the cities above
- `WebSite` + `SearchAction` targeting `/{locale}/collection?q={search_term_string}`
- `BreadcrumbList` on nested pages

JSON-LD URLs must use `absoluteUrl()` / `siteOrigin()`. Do not hardcode Dubai as the only UAE city.

## Machine files

- `public/llms.txt` — corridor, 168 market pages, product routes, no invented legal IDs
- `src/app/robots.ts` — allow Googlebot, Bingbot, GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot; disallow `/admin` and `/api/admin`
- Do not index `/workspace`, `/login`, `/signup`, `/preview`

## Core Web Vitals and links

- Local fonts with `display: swap`
- Editorial images from `/media/editorial/`, sized, no layout shift on heroes
- No dead internal links; new routes need FR/EN/AR metadata
- OG image: ivory `#FAF9F6`, ink `#111111`, architectural monogram, zero gold on black

## Copy rules for crawlers and models

- Prices, yields, estimates: indicative, not contractual
- Demo catalogue labelled as demo
- Do not invent RC, ICE, share capital, or licence numbers
