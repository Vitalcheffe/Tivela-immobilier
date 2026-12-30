---
name: tivela-guided-dashboards
description: Anti-slop dashboard engineering for Tivela role workspaces. Use when building or editing buyer, seller, agent, agency, developer, investor, or admin dashboards.
---

# Tivela guided dashboards

Each account type gets a dedicated workspace. A generic four-tab demo that swaps “role” in a dropdown is not a product.

## Role homes

| Role | Job to be done | Home surface |
|---|---|---|
| Buyer | Find, compare, visit, decide | Saved searches, shortlist, visit pipeline |
| Seller | Price, mandate, choose channel | Express sell, mandate status, agency proposals |
| Independent agent | Represent, visit, close | Pipeline, visits, commission math |
| Agency | Seats, leads, mandates, performance | Agency workspace, not a shared demo |
| Developer | Launch and sell a programme | Studio, inventory, scored leads |
| Investor | Ticket, yield, corridor | Morocco vs UAE comparator, watchlist |
| Admin | Operate the marketplace | Authenticated command center |

If the user is on `/pour-agences` (or the matching audience page), the agency dashboard preview lives **in that page**, interactive, scoped to that role. Do not send every visitor to one `/workspace` demo with a role switcher.

## Sealed corridor (A → B)

The user wants to go from A to B. Tivela builds the path.

1. Name A (entry intent) and B (success state) on the screen.
2. List every action the role can take from here, including dead-ends, empty states, and errors.
3. For each action, show the counter: next step, guardrail, or recovery.
4. Route the path through Tivela strengths: verified agencies, market medians, Smart Estimate, Studio, WhatsApp closer.
5. One primary next action, visually dominant. Secondary actions stay quiet.

Anticipate: empty pipeline, unverified listing, missing photos, stale lead, seat limit, off-market request, bilingual counterparty, MAD vs AED, demo vs live data.

## KPI rules

Every number is justified.

- Show the formula or the source next to the KPI (`median AED/m² × m²`, `DLD sample n=…`, `seat used / seat cap`).
- Indicative figures stay labelled indicative. Never present demo yields as guaranteed.
- No decorative filler cards, fake charts, or vanity “AI score” without inputs.
- Tabular figures, locale-aware currency, same math on every surface that repeats the KPI.

## Screen contract

- Header: who I am, where I am, what B is
- Body: the work, not a marketing collage
- Footer/rail: the next action
- Empty state: the first action that creates B
- Error state: how to recover without leaving the corridor

## Forbidden

- One dashboard for four roles
- “Lorem”, placeholder KPIs, or copy that could belong to any SaaS
- Gold-on-black chrome
- Actions with no resulting state
