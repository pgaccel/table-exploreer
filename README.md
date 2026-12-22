# <Table Explorer App Name>

A lightweight test application for browsing, searching, filtering, sorting, and inspecting tabular datasets using local dummy data. Built to validate UI ergonomics, column virtualization, query/filter states, and export flows without needing a live database.

## Features

- **Table browsing & inspection:** Multi-column grid with sticky headers, row selection, and a slide-over/drawer detail view.
- **Query & shaping:** Instant text search, column-level filters, multi-column sorting, and pagination (or virtualized scrolling).
- **Dummy dataset support:** Pre-seeded JSON/CSV fixtures covering edge cases (nulls, long strings, ISO dates, currencies, duplicates).
- **Schema & metadata preview:** Column types, row counts, and quick summary stats.
- **Export (optional):** Download the currently filtered view as CSV or JSON.

## Tech Stack

- **Frontend:** `<React / Vue / Svelte / Vanilla TS>`
- **Table engine:** `<TanStack Table / AG Grid / custom>`
- **Styling:** `<Tailwind CSS / CSS Modules>`
- **Tooling:** `<Vite / Next.js / pnpm>`

## Project Structure

```text
.
├── data/                  # Dummy datasets (JSON / CSV) & generators
│   ├── users.json
│   ├── orders.json
│   └── seed.ts            # Optional deterministic mock generator
├── src/
│   ├── components/        # Table, filter bar, row drawer, pagination
│   ├── hooks/             # Filtering, sorting, URL query sync
│   ├── types/             # Dataset & column definitions
│   └── App.tsx
└── README.md
```

## Getting Started

### Prerequisites

- Node.js `<version, e.g., 20+>`
- `<pnpm / npm / yarn>`

### Install & Run

```bash
# Install dependencies
pnpm install

# Start the dev server
pnpm dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Run local development server |
| `pnpm build` | Production build |
| `pnpm lint` | Run linter / typecheck |
| `pnpm test` | Run unit or table-interaction tests |

## Dummy Data

Mock data lives under `data/` (or `src/mocks/`) so tests remain deterministic across runs.

- **Datasets included:**
  - `orders.json` — e-commerce records (statuses, totals, timestamps, nullable `coupon_code`).
  - `users.json` — account profiles (roles, last-seen dates, nested tags).
- **Edge cases intentionally included:** empty values, Unicode text, large numbers, and boundary dates for testing sort/filter regressions.
- **Regenerating fixtures (if applicable):**

```bash
pnpm seed -- --rows 1000 --seed 42
```

## Adding a New Table / Dataset

1. Add a fixture file under `data/` (e.g., `data/invoices.json`).
2. Define its TypeScript interface and column config (formatters, sortable/filterable flags).
3. Register the dataset in `<src/config/datasets.ts>`.

## Limitations & Scope

- No authentication, persistence, or backend API; edits/filters only exist in memory (or URL params).
- Not benchmarked for production-scale datasets (`>100k` rows) unless virtualization is enabled.

## License

`<MIT / Unlicensed / Internal Test>`
