# Meeticulous — Super Admin

A React + TypeScript Super Admin console for monitoring platform revenue, cash and liquidity positions, bookings, host KYC verifications, pending queues, sales pipeline, marketing templates, and support operations.

## Features

- **Executive Dashboard (`DashboardOverview`)** — High-level KPI cards with clickable info (`i`) popovers, studio photo emblems, and a wide 80% right-side analytics inspector with trend charts, pie/donut breakdowns, and field comparison calculators.
- **Interactive Analytics Charts (`AnalyticsExplorerChart`)** — Google Analytics-style linear area charts with dynamic date & time range selection (`24h`, `7d`, `30d`, `90d`, `MTD`, and `Custom` datetime pickers), annotations, active left-10% color-filled metric selectors, ordered side series boxes, pie share views, and tabular inspection.
- **Finance & Money (`RevenuePage`, `MoneyPages`)** — Collections, net revenue, host payables, available business cash, ledger positions, payouts, and reconciliation views.
- **Bookings & Operations (`BookingsPage`, `OperationsPages`)** — Booking management, status tracking, and operational monitoring.
- **Hosts & People (`HostsPage`, `PeoplePages`)** — Host onboarding, KYC verification queues, profiles, and user administration.
- **Pending Actions (`PendingActionsPage`)** — Prioritized approval and review queues across the platform.
- **Sales & Marketing (`SalesPages`, `InsightsPages`, `MarketingOpsPages`)** — Lead pipeline, sales desk, reports, activation insights, and marketing templates.
- **Support & Settings (`SupportSystemPages`, `SettingsPage`)** — Support inbox, insights, system controls, light/dark theme toggle, command palette, and background scroll-locked drawers/modals.

## Tech Stack

- **Framework:** React 19 + TypeScript 7
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router v6
- **Charts:** Recharts 3
- **Icons:** Flaticon UIcons (`@flaticon/flaticon-uicons`) & Lucide React (`lucide-react`)

## Prerequisites

- **Node.js** `v26.15.1` (specified in `.nvmrc` and `package.json`)
- **npm** (bundled with Node.js) or `bun`

## Run Locally

1. **Select the Node.js version (if using `nvm`):**

   ```bash
   nvm use
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

   The app will start on **http://localhost:3000** (bound to `0.0.0.0:3000`).

4. **Type-check and build for production:**

   ```bash
   npm run lint
   npm run build
   ```

5. **Preview the production build locally:**

   ```bash
   npm run preview
   ```

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `vite --port=3000 --host=0.0.0.0` | Starts the Vite dev server on port `3000`. |
| `build` | `vite build` | Builds the production bundle into `dist/`. |
| `preview` | `vite preview` | Serves the production build locally. |
| `lint` | `tsc --noEmit` | Runs TypeScript type checking without emitting files. |
| `clean` | `rm -rf dist server.js` | Removes build output artifacts. |

## Project Structure

```text
.
├── index.html                  # App HTML entry point
├── metadata.json               # App name & description metadata
├── .nvmrc                      # Node.js version (v26.15.1)
├── package.json                # Dependencies, scripts, and Node engine
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── public/                     # Static public assets
└── src/
    ├── main.tsx                # React root bootstrap
    ├── App.tsx                 # Route definitions & app shell
    ├── index.css               # Global Tailwind v4 styles & theme tokens
    ├── assets/                 # Images and visual assets (incl. KPI emblems)
    ├── components/
    │   ├── charts/             # AnalyticsExplorerChart & chart controls
    │   ├── common/             # KpiStatCard, CardDetailModal, drawers, modals
    │   └── layout/             # AdminLayout, Sidebar, TopHeader
    ├── context/                # AdminContext global UI & inspector state
    ├── data/                   # App datasets and structured records
    ├── hooks/                  # Custom hooks (e.g., useBodyScrollLock)
    ├── pages/                  # Feature pages for every admin section
    └── types/                  # Shared TypeScript interfaces
```

## Troubleshooting

- **Port `3000` already in use:** Stop the process using port `3000` or override it via `npx vite --port=3001 --host=0.0.0.0`.
- **Missing packages error:** Delete `node_modules` and rerun `npm install`.
- **Type errors:** Run `npm run lint` to inspect exact TypeScript diagnostics.
