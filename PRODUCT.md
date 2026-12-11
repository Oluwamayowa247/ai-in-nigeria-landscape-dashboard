# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: policymakers and partners (government, development partners, funders) who are sent a link to the Nigeria AI Landscape Report 2026 and skim it, often between meetings, on a laptop or a phone. In the first ten seconds they need a few headline numbers, the picture across the states, and which startups to watch. Secondary: the AI community, startups and press, who explore deeper (startup pages, sectors).

## Product Purpose

An interactive dashboard of the AI in Nigeria Foundation's Nigeria AI Landscape Report 2026 (152-page PDF, 3rd edition), so readers see the data instead of reading the book. Success: a reader can quote the headline findings, find their state, and open any watchlist startup without opening the PDF.

## Positioning

The only view of this report's own survey (n = 261, fieldwork 21 Apr – 5 Jul 2026), its 36-state + FCT maturity scorecard, its 123-company startup map and its 20-startup watchlist in one place, with every number traceable to its report page.

## Operating Context

Built as a Claude Data dashboard (artifact): figures come from datasets in its store, and each number shows its source in the Sources panel. Readers open it in claude.ai, in light or dark theme. Printing is via Share > Export > PDF only.

## Capabilities and Constraints

- Tabs: Overview, Survey, Sectors, States, Startups (with a page per watchlist startup, linkable as #startup-<slug>), Global context.
- Data is fixed, taken from the report PDF; startup websites and logos come from each company's own site. Autogon AI and Reforest AI have no logo (initials shown).
- Platform rules: one-writer page (data-decided elements are drawn only by dash.draw), no module scripts, no inline handlers, images only as data: or /_blob/ uploads, no other hosts fetched.
- Readers need both a white (light) mode and a dark mode, with a toggle in the top bar that starts on the viewer's own theme.

## Brand Commitments

- AI in Nigeria logo (user-supplied): magenta-to-blue rounded vertical bars with dots, "AI-i-Nigeria" wordmark in blue-violet, tagline "AI IN NIGERIA". The logo's colours lead the dashboard's palette (confirmed 2026-12-11), replacing the earlier purple design system.
- Must not look generic or "AI-generated" (user feedback, 2026-12-11).
- Named references (user-supplied): Risevest's Alma page (risevest.com/alma) and a clean admin "order statistics" dashboard screenshot.

## Evidence on Hand

- Report PDF: AI-in-Nigeria-Landscape-Report-2026 (2).pdf (152 pages).
- Datasets already in the dashboard store: headline, adoption_stage, spend, tools, barriers, barrier_pairs, ndpa, sector_survey, sector_maturity, states, startup_map, startups, oxford_rank, unesco_ram, africa_scorecard.
- 18 startup logos uploaded from the companies' own sites.
- No testimonials, quotes from officials or press coverage are on hand; none may be invented.

## Product Principles

1. The report's numbers lead; decoration never competes with a figure.
2. Every figure is traceable to the report: no number without a source.
3. Skimmable first, explorable second: the first screen answers the policymaker's three questions.
4. The brand shows in precise details (logo, colour, type), not in effects.

## Accessibility & Inclusion

Readable at about 400px wide beside a chat and on phones; both themes meet WCAG AA contrast for text; charts have text labels and screen-reader descriptions.
