---
name: tivela-estateo-design
description: Estateo daylight visual grammar for Tivela. Use when designing or editing any public UI, brand mark, favicon, OpenGraph image, or marketing surface.
---

# Tivela Estateo design

Daylight architectural luxury. Ivory paper, ink drawing, stone hairlines. The founder rejects gold on black.

## Palette (strict)

| Role | Token |
|---|---|
| Surface | `#FAF9F6` ivory / `#FFFFFF` |
| Ink | `#111111` monogram and type |
| Stone | `#E7E3DC` / `#D8D2C7` / `#E5E1D8` hairlines |
| Muted type | `#5C5852` / `#6B6B6B` |

Forbidden on icons, favicons, Apple icons, OpenGraph, manifest, and logo defaults:

- Gold / champagne fills: `#D4AF37`, `#C9A962`, `#B8963E`, `#C5A059`, `#B89B5E`, `#C4A574`
- Gold-on-black lockups (`#0A0A0A` / `#0A0A0B` fields with gold marks)

## Typography

- Structure: Plus Jakarta Sans
- Voice: Instrument Serif, including italic for the second line of a headline
- Arabic: Amiri + Noto Kufi Arabic, `dir="rtl"`
- Tracking on the wordmark stays wide (`TIVELA`), never decorative gold foil

## Imagery

- Real local photographs only: `/media/editorial/*.jpg`
- No AI-generated villas, interiors, skylines, or people
- No Unsplash/Pexels hotlinks in new UI when a local editorial file exists

## Layout grammar

- Generous whitespace, one primary action per viewport
- Crisp 1px hairline borders, not heavy drop shadows or glassmorphism
- Architectural frames around photography; captions in small caps / tracked sans
- Logo: `TivelaLogo` / `TivelaMark` in ink on ivory, or ivory on ink. Never champagne fill

## Checklist before shipping UI

1. Favicon / OG / manifest still ivory + ink?
2. Any gold hex slipped into a default brand surface?
3. Photos from `/media/editorial/`?
4. Mixed sans + italic serif on editorial headlines?
5. Hairlines `#E7E3DC` family, not gold rules?
