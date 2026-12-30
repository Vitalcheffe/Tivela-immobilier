---
name: tivela-estateo-design
description: Daylight glass visual grammar for Tivela. Use when designing or editing any public UI, brand mark, favicon, OpenGraph image, or marketing surface.
---

# Tivela daylight design

Airy light grey-blue canvas, frosted glass, pastel atmosphere, cobalt and vivid chart colors. The founder rejected the ivory editorial restyle and gold-on-black luxury.

The shared product brief wins over any older ivory / hairline / no-glass rule.

## Palette (strict)

| Role | Token |
|---|---|
| Canvas | `#EEF1F5` |
| Glass | `rgba(255,255,255,0.62)` with blur |
| Ink | `#111114` |
| Muted | `#8A8F98` for large secondary type only |
| Small text | `#5F6672` or darker, to meet WCAG AA |
| Cobalt | `#2F55FF` |
| Pink | `#FF5FA8` |
| Green | `#3CCB7F` |
| Orange | `#F59A4A` |
| Lavender | `#A78BFA` |
| Radii | 20–28px panels, pill CTAs |

Forbidden on icons, favicons, Apple icons, OpenGraph, manifest, and logo defaults:

- Gold / champagne fills: `#D4AF37`, `#C9A962`, `#B8963E`, `#C5A059`, `#B89B5E`, `#C4A574`
- Gold-on-black lockups
- Ivory paper `#FAF9F6` as the site canvas

## Typography

- Structure: Plus Jakarta Sans
- Voice: Instrument Serif italic for one accent phrase in a headline
- Arabic: Amiri + Noto Kufi Arabic, `dir="rtl"`
- Wordmark: keep the logo from commit `94a1b47` (`TivelaLogo`, favicon, app icons, OG). Do not replace the mark.

## Imagery

- Real local photographs only: `/media/editorial/*.jpg`
- No unapproved AI-generated villas, interiors, skylines, or people
- Owner-approved Higgsfield brand media may be used: `/media/brand/tivela-hero-loop.mp4` with poster, plus Morocco and UAE stills. Label them as illustrative brand visuals, never as a specific listing. Hero video is muted, autoplay, playsinline; reduced motion shows the poster only.
- No Unsplash/Pexels hotlinks in new UI when a local editorial file exists

## Layout grammar

- Floating glass navigation, black pill CTAs, pastel gradients
- Charts: cobalt, pink, mint, orange, hatched fills, segmented bars, big tabular numerals
- Status pills on photography
- Persistent market switch: Maroc | Émirats arabes unis | Comparer
- Two markets only, never a world map

## Maps

Tivela handles high-value transactions. Never draw fake, schematic, or hand-drawn SVG maps.

Every map uses real geography and WGS84 coordinates, bounded to Morocco and the UAE. Workstream B owns `/carte` and map components. Public pages may link into `/carte?hub=MA|AE|compare`.

## Checklist before shipping UI

1. Canvas `#EEF1F5`, glass surfaces, cobalt accents?
2. Any gold or ivory canvas slipped back in?
3. Photos from `/media/editorial/`?
4. Mixed sans + italic serif on headlines?
5. Small text dark enough for WCAG AA?
6. No invented listings, people, or KPIs?
7. Morocco / UAE / Compare available without a world map?
