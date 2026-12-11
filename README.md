# Nigeria AI Landscape Report 2026: Dashboard

An interactive dashboard of the *Nigeria AI Landscape Report 2026* (3rd edition, AI in Nigeria Foundation). It covers the survey findings, sector and state maturity, the 20 startups to watch (each with its own page), and Nigeria's global AI readiness. It has light and dark themes.

It is a static site with no build step. To run it locally:

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Layout

| Path | What it is |
|---|---|
| `index.html` | The page |
| `assets/ng.css` | All styles, with light and dark theme tokens |
| `assets/ng-core.js` | Shared helpers, chart primitives and derived values |
| `assets/ng-draw.js` | Every chart, table and startup page, plus tabs and the theme switch |
| `assets/runtime.js` | Serves the tables to the charts and keeps a link per tab (`#states`, `#startup-termii`) |
| `data/*.json` | The report's tables, one file per table |
| `assets/data.js` | Generated from `data/` |
| `DESIGN.md` | Colours, type and component rules |

## Changing the data

Edit a file in `data/`, then run:

```sh
node scripts/build-data.mjs
```

## Sources and credits

- Every figure comes from the Nigeria AI Landscape Report 2026. Global figures come from the sources the report cites: Oxford Insights, UNESCO RAM, OECD, Cybernews and the World Justice Project.
- Startup logos belong to their companies and were taken from each company's own website.
- Font: [Figtree](https://github.com/erikdkennedy/figtree), SIL Open Font License (`assets/fonts/OFL.txt`).
- Charts: [d3](https://d3js.org), ISC License (`assets/vendor/LICENSE-d3.txt`).
