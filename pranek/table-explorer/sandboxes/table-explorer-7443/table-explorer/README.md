# Table Explorer

Browse, search, filter, sort, inspect and export local dummy datasets (no backend, no database).

## Run

```
npm install
npm run build   # type-check + bundle to dist/
npm start       # serves dist/ on $PORT (default 3000)
```

## Features
- Virtualized grid (TanStack Table + Virtual), sticky headers, row selection, slide-over row drawer.
- Instant search, per-column filters, multi-column sort (Shift+click), pagination or "All" (virtualized scroll).
- All state is in the URL: `ds`, `q`, `sort`, `f.<column>`, `page`, `size`, `row`.
- Schema & stats tab; export the filtered/sorted view (or selected rows) as CSV or JSON.

## Datasets
Fixtures live in `data/` (`orders.json`, `users.json`). Regenerate deterministically:
`npm run gen -- 1000 42` (rows, seed). Hand-written edge cases are in `data/edge-cases.ts`.

To add a dataset: drop a fixture in `data/`, create `src/datasets/<name>.ts` with a `DatasetConfig`
(columns: type, formatter, `sortable` / `filterable` flags), and register it in `src/datasets/index.ts`.

## Notes
Bundled with esbuild + Tailwind CLI (the package registry gateway cannot serve Vite's metadata).
