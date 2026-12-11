# Design: Nigeria AI Landscape dashboard

Recorded from the built page (Claude Data dashboard, files `index.html`, `ng.css`, `ng-core.js`, `ng-draw.js`), 2026-12-11.

## World

The AI in Nigeria logo sets the language: rounded vertical bars that run magenta to blue, on a neutral page. White in light mode, ink-black in dark mode, with deep-indigo full-bleed bands for the opening and the readiness story. References the user named: Risevest Alma (centred profile, segmented stat strip, pill actions), Lendsqr Nigeria (alternating colour bands, saturated tiles with watermark numbers) and a clean admin dashboard (hairline cards, uppercase table headers, sector pills).

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-bg` / `--color-panel` | #FFFFFF / #FFFFFF | #09091A / #121327 | page, cards |
| `--color-fg` / `--color-fg-muted` | #10122B / #565B76 | #F2F3FA / #A4A8C6 | text |
| `--color-border-line` | #E3E5EE | #262842 | hairlines |
| `--ng-soft` | #F5F6FA | #0F1023 | table headers, side panel, chips |
| `--ng-a` (iris) | #4A3AF7 | #8A7DFF | primary series, selection |
| `--ng-b` (magenta) | #C81AD8 | #EE52FA | selection ring, dots |
| `--ng-c` (blue) | #0B4BF5 | #5A8CFF | third series |
| `--ng-ink` | #110D45 | #17124F | indigo bands |
| `--ng-t-iris/magenta/blue` | #4A3AF7 / #A3169B / #0B4BF5 | #3E2FDB / #8E1287 / #0A40D2 | finding tiles (white text) |
| `--ng-ok` | #0E7A4A | #45D190 | good change |

Logo gradient (bars only): #F000F0 to #9A2CF3 to #4838F8 to #2F49F8. Gradients appear nowhere else. Sequential ramps (tile map, heat cells) mix `--ng-a` into the panel colour.

## Type

Figtree (OFL, self-hosted as an upload) for everything. Hero 58px/800, -0.035em (40px on phones). Section heads 32-34px/800. Startup name 50px/800. Strip numbers 36px/800 tabular. Card titles 16px/700. Body 15px. Captions 13px. Table headers 12px uppercase, +0.04em.

## Shape and space

Cards: 16px radius, 1px hairline, 24px padding. Strips and tiles: 20px radius. Buttons, chips, tabs, search and selects: pills. Content width 1180px with 32px gutters (16px on phones). Sections are spaced 72px apart (56px on phones).

## Components

- Top bar: compact logo (tagline removed for small sizes), report label, pill tabs, Light/Dark switch (starts on the reader's theme and remembers the choice).
- Opening band: headline, lede, dotted meta line, white pill and ghost pill, and the adoption journey drawn as logo bars with a magenta dot over the tallest bar.
- Stat strip: four centred cells split by hairlines. It overlaps the band's lower edge on the overview.
- Finding tiles: saturated colour, white text, a watermark number bottom right.
- Startup cards: logo on a white tile (always light, so dark marks stay visible), sector pill, three-line description, name and base.
- Startup page: centred profile (112px logo tile, name, dotted tags, lede, ink pill to the website, stat strip, previous and next) and a soft side panel with the report's case and peers.
- Icons: one 2px-stroke SVG set (arrows, trend, sun, moon). No glyph icons.

## Motion

Panels fade up in 0.22s. The opening bars rise once. Cards lift 2px on hover. All motion sits behind `prefers-reduced-motion: no-preference`.

## Rules

- No gradient text, eyebrow labels, section numbers, icon chips or coloured side borders.
- Every figure is a marked, data-drawn element.
- Logos always sit on a white tile.
