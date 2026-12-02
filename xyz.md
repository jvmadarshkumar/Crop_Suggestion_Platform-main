# Krishi Mandi Price Prediction & Crop Suggestion Platform
## Complete Project Understanding & Interview Preparation Guide

This document explains the whole project as it actually exists in the
repository: what it does, how every part is built, why each decision was
made, and how to talk about it in an interview.

Every file path, function name, endpoint, and model named here was read
directly from the source code. Where something is *not* implemented, this
document says so plainly.

---

## 1. Project Overview

### The problem this solves

An Indian farmer deciding what to plant and when to sell works from whatever
they are told: a trader's number, a rumour, or a visit to the market. Official
mandi prices *are* published every day, but they are spread across hundreds of
markets and are hard to read. Two practical questions follow:

1. **Which crops suit my land this season?** The answer depends on soil,
   season, irrigation and the size of the plot, and it is usually given by
   opinion rather than by a rule.
2. **Is now a good time to sell?** That needs the recent price history of
   *my* crop at *my* market, which nobody has time to assemble by hand.

### The proposed solution

A web application that turns a short farm profile into an explanation:

- **Mandi prices** for the crops, states, districts and markets that were
  actually recorded, each row labelled with its source and its freshness.
- **Crop suitability suggestions**, ranked by a documented rule set, where
  every suggestion says which of the farmer's inputs matched and which could
  not be checked.
- **Selling-period insights**, built only from prices that were really
  observed, with an estimate shown *only* when there is enough history and an
  honest "not enough data" when there is not.

The governing rule is that **the app never invents a price**. If the data
source cannot be read, the app says so instead of showing something
plausible.

### Why this project was developed

It is a full-stack college project built around a Government of India open
data resource (data.gov.in). The goal was to demonstrate a complete,
production-shaped workflow: a real frontend, a real API, a real database, a
real external data integration, migrations and seeds, tests, and honest
documentation — rather than a CRUD app with hardcoded arrays.

### Intended users

Primary: **farmers and agricultural advisors** in India who need a quick
answer about crop choice and mandi pricing. Secondary: **agricultural
students and extension officers** who want to see a rule-based ranking and a
forecast explained rather than asserted.

### Main features

| Feature | What the user gets |
| ------- | ------------------ |
| Farmer profile | State, district, soil type, season, land area + unit, optional irrigation, optional current crop |
| Mandi price dashboard | Filter by crop, state, district, market, date; compare markets; see the price trend |
| Crop suggestions | Ranked crops with matched and missing criteria, plus the crops left out and why |
| Selling-period insights | Observed direction, a baseline estimate with its evidence, plain-language guidance |
| Data-source status | Every screen says whether it shows seeded demo records or live government data |
| Next.js demonstrations | Server Component, SSG and SSR pages for the framework requirement |

### What makes this different from a CRUD application

1. **Truthfulness is enforced in code, not in prose.** Every record carries a
   dataStatus and a source; the provider interface refuses to substitute demo
   rows for a failed live request; the forecast returns
   insufficient_data instead of a number it cannot justify.
2. **A provider abstraction.** A demo source and the official data.gov.in
   source sit behind one interface, so the rest of the code never knows which
   one answered.
3. **A deterministic rule engine with explainable output.** Every suggestion
   shows the matched criteria, the missing criteria, the rule version and the
   scoring method.
4. **Real statistics.** Trend and forecast both use the same least-squares
   fit, with documented thresholds and a stated uncertainty model.
5. **Privacy was designed, not bolted on.** A saved profile is only readable
   with an unguessable per-profile token, and only its hash is stored.

### What happens when a farmer uses the application

1. They open the dashboard and immediately see a **Demo data** badge, so they
   know the prices are demonstration records.
2. They browse the **Mandi Prices** dashboard: pick a crop, narrow by state,
   then district, then market, and watch the table, summary cards and chart
   update.
3. They fill in the **farm profile** on the dashboard — state, district, soil
   type, season, land area and unit, optionally irrigation and current crop.
4. The app saves the profile, ranks suitable crops, and shows the observed
   price trend plus a forecast (or an honest "not enough data").
5. They open **Crop Suggestions** and see the same analysis, still there
   after a page reload.

### A real-world example

Sunita farms 2.5 acres of black soil in Nashik, Maharashtra, and farms in the
kharif season with drip irrigation. She enters that on the dashboard.

- The app converts 2.5 acres to 2.5 acres (she used acres) and compares it
  against the stored rules.
- **Cotton** is ranked first: the cotton rule allows black or red soil, the
  kharif season, drip or flood irrigation, and land between 0.5 and 5 acres.
  Her profile confirms all four, so the score is 100% of the rule matched.
- **Onion** is ranked lower: the onion rule allows loamy/alluvial soil, so
  black soil *contradicts* it and onion is removed from the shortlist with
  the reason spelled out.
- The app then picks the market for the price analysis: Nashik APMC, because
  it is in her own district.
- The seeded series for cotton at Nashik APMC has 7 daily observations, so
  the trend is calculated (rising) **and** the forecast threshold is met, so
  an estimate appears — labelled **weak evidence**, because 7 days is thin.
- The panel also says plainly: *this is observed market information, not
  advice on when to sell*.

If she had chosen a district with no price records, the app would say so
instead of showing numbers from somewhere else without explanation.

---

## 2. Complete Tech Stack

Everything below is present in the repository's package files. Nothing is
listed "because it is common".

### React 19 (frontend/)

- **What it is:** the UI library. Components, hooks, state.
- **Why:** it is the standard for this kind of app and the team knew it.
- **Where:** frontend/src/main.tsx mounts it; frontend/src/App.tsx holds
  the route table; every file in frontend/src/components/ and
  frontend/src/pages/ is React.
- **Responsibility:** rendering. React components never talk to the database
  and never see a secret.

### Vite 8 (frontend/)

- **What it is:** the dev server and build tool.
- **Why:** its dev server starts in milliseconds and the production build is
  fast. For a separate SPA that only talks to an API, a full framework server
  would be wasted weight.
- **Where:** frontend/vite.config.ts, frontend/index.html, and the
  dev / build / preview scripts in frontend/package.json.
- **Responsibility:** serving and bundling the React app. Vite also
  **injects only VITE_* environment variables** into the bundle, which is
  what keeps secrets out of the browser by construction.

### TypeScript 5.9 (both apps)

- **What it is:** a typed superset of JavaScript.
- **Why:** the domain logic is full of unions ("LIVE or RECENT or DEMO"),
  optional fields, and Decimal-to-number conversions. Types catch those at
  compile time.
- **Where:** every .ts and .tsx file. Strict mode is on in
  backend/tsconfig.json, frontend/tsconfig.app.json and
  frontend/tsconfig.test.json.
- **Responsibility:** type safety. Notably backend/src/lib/providers/types.ts
  re-declares the database enums as plain string unions so the provider layer
  never imports the generated Prisma client.

### Next.js 16 App Router (backend/)

- **What it is:** a React server framework. Used here for its **Route
  Handlers** (the HTTP API) and for three small framework-demonstration
  pages.
- **Why:** Route Handlers give a typed, deployable HTTP API in the same
  repository as the rendering demos the course requires.
- **Where:** backend/src/app/api/*/route.ts (the API),
  backend/src/app/page.tsx, backend/src/app/rendering/ssg/page.tsx,
  backend/src/app/rendering/ssr/page.tsx, and
  backend/src/proxy.ts.
- **Responsibility:** the API, plus the SSG/SSR/Server-Component
  demonstrations. **It is not the product UI.**

### PostgreSQL 18

- **What it is:** the relational database.
- **Why:** the data is genuinely relational (observations belong to a crop
  *and* a market on a date), it gives real foreign keys and transactions,
  and it is what Prisma supports best.
- **Where:** the krishi_mandi database, reached through Prisma.
- **Responsibility:** storing crops, markets, price observations, suitability
  rules and saved farmer profiles.

### Prisma 7 (@prisma/client + prisma)

- **What it is:** a typed ORM. You describe models in a schema file; Prisma
  generates a client and applies versioned SQL migrations.
- **Why:** hand-written SQL for five models with joins would be more code and
  more risk than a schema plus migrations.
- **Where:** backend/prisma/schema.prisma,
  backend/prisma/migrations/, backend/src/lib/db/client.ts,
  backend/src/lib/db/repositories.ts.
- **Responsibility:** schema definition, migrations, and all SQL. Prisma 7
  connects through a **driver adapter** (backend/src/lib/db/adapter.ts
  wraps @prisma/adapter-pg), because Prisma 7 no longer accepts a plain
  datasourceUrl.

### Zod 4 (backend/)

- **What it is:** a runtime schema validation library.
- **Why:** TypeScript types vanish at runtime. A request body arriving over
  HTTP has to be checked at runtime, and Zod gives one schema that both
  validates and infers the TypeScript type.
- **Where:** backend/src/lib/api/validation.ts,
  backend/src/lib/services/mandiService.ts (query schemas),
  backend/src/lib/services/farmProfileService.ts (profile schema),
  backend/src/lib/providers/normalize.ts (upstream record schema).
- **Responsibility:** every untrusted input — query strings, JSON bodies, and
  upstream provider payloads.

### uPlot 1.6 (frontend/)

- **What it is:** a tiny time-series charting library (~50 kB, no
  dependencies, MIT).
- **Why:** Recharts and visx were rejected because they pull in a state
  manager and several packages for one line chart.
- **Where:** frontend/src/components/charts/UplotChart.tsx, used by
  PriceTrendChart.tsx and MarketComparisonChart.tsx.
- **Responsibility:** drawing the price trend and market comparison charts.
  The wrapper also renders a visually hidden table with the same numbers, so
  the chart has a text alternative.

### Node.js 20.19+ and npm workspaces

- **What it is:** the runtime and the monorepo installer.
- **Why:** one npm install at the root installs both workspaces; one
  npm run build builds both.
- **Where:** the root package.json declares "workspaces": ["frontend",
  "backend"].
- **Responsibility:** dependency management and the shared command surface.

### data.gov.in (external)

- **What it is:** the Government of India's open data platform. The resource
  used is *Current Daily Price of Various Commodities from Various Markets
  (Mandi)*, resource id 9ef84268-d588-465a-a308-a864a43d0070, published
  by the Directorate of Marketing and Inspection.
- **Why:** it is the official daily mandi price feed, and it is free with a
  per-user API key.
- **Where:** backend/src/lib/providers/dataGovInProvider.ts.
- **Responsibility:** supplying real observations in live mode. It is
  **optional** — the app runs fully on seeded demo data without a key.

### Also present, and used

| Package | Where | What it does here |
| ------- | ----- | ----------------- |
| react-router-dom | frontend/src/App.tsx | Client-side routing for the four product routes |
| @prisma/adapter-pg | backend/src/lib/db/adapter.ts | The PostgreSQL driver adapter Prisma 7 needs |
| eslint + eslint-config-next | backend/eslint.config.mjs | Backend linting, with the Next.js rules |
| oxlint | frontend/.oxlintrc.json | Frontend linting (fast, Rust-based) |
| babel-plugin-react-compiler | backend package.json | The React Compiler, enabled in next.config.ts |
| typescript | both | The compiler and type checker |

### The unusual architecture, explained carefully

**This is not a conventional Next.js full-stack application.** A normal
Next.js app serves the HTML page *and* the API from the same routes, so the
React components run inside the Next.js server process.

Here there are **two separate applications**:

1. frontend/ — a React SPA built with Vite. It is the **only** user-facing
   interface. It is a static bundle; it has no server component.
2. backend/ — a Next.js app that is used **as an HTTP API service**. It
   serves JSON at /api/*. It also contains three small pages
   (/, /rendering/ssg, /rendering/ssr) whose only job is to
   demonstrate Server Components, SSG and SSR for the course requirement.

They communicate over **plain HTTP/JSON**:

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        SPA["React + Vite SPA<br/>frontend/ :5173"]
    end
    subgraph Server["Node.js"]
        API["Next.js App Router<br/>backend/ :3000"]
        JSON["JSON at /api/*<br/>Route Handlers"]
        Demo["Server Components<br/>/ and /rendering/*"]
    end
    SPA -- "HTTP/JSON via<br/>VITE_API_BASE_URL" --> JSON
    Demo -.->|"not part of<br/>the product UI"| Browser
```

**Why split them?**

- The brief explicitly says the React app is the primary product UI and the
  Next.js app is the API service plus framework demonstrations.
- It keeps a hard boundary: the browser physically cannot reach Prisma, the
  database URL, or the provider key, because the code that holds them lives
  in a different application that never runs in the browser.
- It makes the CORS story real and testable rather than theoretical, because
  the two apps genuinely sit on different origins during development
  (:5173 and :3000).

**How they talk to each other.** The frontend reads
VITE_API_BASE_URL from frontend/.env
(frontend/src/lib/apiConfig.ts), and frontend/src/lib/apiClient.ts
wraps fetch in one helper that unwraps the standard envelope
{ success: true, data } or throws a typed ApiRequestError.

---

## 3. Project Folder Structure

### Simplified tree

```text
krishi-mandi-platform/
├── package.json              npm workspaces root; all shared scripts
├── package-lock.json         one lockfile for both workspaces
├── .gitignore                ignores .env files, dist/, .next/, generated/
├── PRD.md                    product requirements (FR-01 … FR-12)
├── AGENTS.md                 coding rules for any agent working on this repo
├── TRACER.md                 phase-by-phase record of what was built and verified
├── README.md                 setup, API reference, methodology, limitations
├── ARCHITECTURE.md           diagrams of the system and its data flows
├── PROJECT_GUIDE.md          this document
│
├── frontend/                 React + Vite + TypeScript  (the product UI)
│   ├── index.html            Vite entry HTML
│   ├── vite.config.ts        Vite config (React plugin only)
│   ├── .oxlintrc.json        frontend lint rules
│   ├── tsconfig.app.json     type-check config for the app
│   ├── tsconfig.test.json    type-check config for the test files
│   └── src/
│       ├── main.tsx          mounts React, BrowserRouter, global CSS
│       ├── App.tsx           the route table, wrapped in AppShell
│       ├── pages/            one component per route
│       ├── components/       ui / analysis / mandi / farm-profile / charts
│       ├── lib/              API clients, hooks, validation, pure helpers
│       └── styles/           design tokens and global CSS
│
└── backend/                  Next.js App Router  (the API service)
    ├── next.config.ts        cacheComponents, partialPrefetching, reactCompiler
    ├── prisma7.config.ts     Prisma CLI configuration
    ├── prisma/
    │   ├── schema.prisma     models, enums, indexes, constraints
    │   ├── migrations/       versioned SQL, applied in order
    │   ├── seed-data.ts      pure, deterministic demo data
    │   ├── seed.ts           idempotent upsert seed script
    │   ├── verify-seed.ts    live-database verification script
    │   ├── prune-profiles.ts retention script (needs --confirm to delete)
    │   └── seed-data.test.ts invariants of the seed data
    └── src/
        ├── proxy.ts          CORS gate + preflight handling for /api/*
        ├── components/
        │   └── ClientCounter.tsx   the one Client Component in the Next.js app
        ├── app/
        │   ├── layout.tsx    minimal root layout
        │   ├── page.tsx      Server Component index for the demos
        │   ├── rendering/ssg/page.tsx   SSG demonstration
        │   ├── rendering/ssr/page.tsx   SSR demonstration
        │   └── api/          Route Handlers (one folder per endpoint)
        └── lib/
            ├── api/          response envelope, errors, validation, CORS, env
            ├── db/           Prisma client, driver adapter, repositories
            ├── providers/    provider contract, demo + data.gov.in, normalisation
            └── services/     all domain logic
```

### Root files

| Path | Responsibility | Used by |
| ---- | -------------- | -------- |
| package.json | npm workspaces + 15 shared scripts (build, test, lint, typecheck, db:*) | everyone |
| package-lock.json | the single dependency lockfile | npm ci |
| .gitignore | keeps .env*, dist/, .next/, generated/ out of Git | Git |
| PRD.md | the product requirements (FR-01 … FR-12) | the whole project |
| AGENTS.md | the coding rules: architecture, truthfulness, security, workflow | every contributor |
| TRACER.md | the phase-by-phase record, including what was *not* verified | the project log |
| README.md | setup, environment, API reference, methodology, known limitations | anyone running it |
| ARCHITECTURE.md | Mermaid diagrams of the architecture and data flows | presentations |

### frontend/src — the product UI

| Path | Responsibility |
| ---- | -------------- |
| main.tsx | Mounts React in StrictMode inside a BrowserRouter. |
| App.tsx | The route table: /, /mandi-prices, /crop-suggestions, /data-sources, and a catch-all NotFoundPage. Wrapped in AppShell. |
| components/layout/AppShell.tsx | Header, primary nav, skip link, main landmark, footer with the disclaimer. |
| components/ui/ | The design system: Button, Card, FormField (label + hint + error wiring), StateMessage (loading/empty/error), StatusBadge, Disclaimer. |
| components/farm-profile/FarmProfileForm.tsx | The profile form: validation, submit, loading, success and error states. |
| components/analysis/ | ProfileAnalysisView, CropSuggestionList, PriceInsightPanel — the Phase 8 results. |
| components/mandi/ | The dashboard sections: filter bar, summary cards, charts, table, pagination, relevant markets. |
| components/dashboard/DataSourceStatus.tsx | The live DEMO/LIVE strip, read from the API rather than hardcoded. |
| components/charts/UplotChart.tsx | The uPlot wrapper plus the visually hidden data table. |
| lib/apiConfig.ts | Reads VITE_API_BASE_URL, builds absolute URLs. |
| lib/apiClient.ts | getJson / postJson: unwrap the envelope, throw ApiRequestError. |
| lib/mandiApi.ts | Typed clients + buildPriceQuery for the price, market, crop, history and data-source endpoints. |
| lib/farmProfileApi.ts | Typed clients for the two profile endpoints, including the token header. |
| lib/farmProfileValidation.ts | The shared option lists and limits — deliberately free of React so the backend can import it in a test. |
| lib/analysisPresentation.ts | Pure wording helpers (qualityLabel, trendLabel, scoreLabel…). |
| lib/priceAnalytics.ts | Pure client-side calculations: summaries, market comparison, chart points, filter options. |
| lib/analysisTokenStorage.ts | Session-storage helpers for the profile access token. |
| lib/useMandiDashboard.ts | The dashboard's state and requests. |
| lib/useSavedAnalysis.ts | Loads the saved profile's analysis using the stored token. |
| styles/tokens.css, styles/global.css | Design tokens, focus ring, .visually-hidden, skip link. |

### backend/src — the API service

| Path | Responsibility |
| ---- | -------------- |
| proxy.ts | Runs before every /api/* request. Rejects unapproved origins with 403 and answers preflight requests with 204. |
| app/api/health/route.ts | Liveness of the API process only. |
| app/api/crops/route.ts | The supported-crop catalogue (reference data). |
| app/api/markets/route.ts | Markets and their latest price. |
| app/api/mandi-prices/route.ts | Price observations, filtered and paginated. |
| app/api/mandi-prices/history/route.ts | The price series for one crop at one market. |
| app/api/data-sources/route.ts | Which provider is active, and a real probe of the upstream. |
| app/api/farm-profile/analyze/route.ts | Validate, store and analyse a profile; returns the access token. |
| app/api/farm-profile/analysis/route.ts | Read one saved profile back, with the token. |
| app/api/[...path]/route.ts | JSON 404 for unknown API paths. |
| lib/api/response.ts | jsonOk, jsonError, toErrorResponse, noStore. |
| lib/api/errors.ts | ApiError, ValidationError, NotFoundError, and the error-code list. |
| lib/api/validation.ts | parseValue, parseQuery, parseJsonBody, boundedIntQuery. |
| lib/api/cors.ts | The CORS headers and the origin decision. |
| lib/api/env.ts | Server-only environment reading and the CORS allowlist. |
| lib/db/client.ts | The single Prisma client (cached on globalThis). |
| lib/db/adapter.ts | Builds the PostgreSQL driver adapter from DATABASE_URL. |
| lib/db/repositories.ts | Every database query in the project. |
| lib/providers/types.ts | The MandiPriceProvider contract and the normalised record types. |
| lib/providers/registry.ts | getMandiProvider() — picks demo, live, or an unusable provider. |
| lib/providers/demoProvider.ts | Serves the seeded rows, forcing DEMO status. |
| lib/providers/dataGovInProvider.ts | The live upstream: paging, caching, retries, backoff. |
| lib/providers/normalize.ts | Strict normalisation of upstream records. |
| lib/providers/errors.ts | ProviderError and its four kinds. |
| lib/services/mandiService.ts | Query schemas + the price, market, history and data-source services. |
| lib/services/cropService.ts | The crop catalogue service. |
| lib/services/farmProfileService.ts | The profile Zod schema and the provider-matching summary. |
| lib/services/cropSuitabilityService.ts | The rule-matching and ranking engine. |
| lib/services/trendAnalysisService.ts | The observed direction. |
| lib/services/forecastService.ts | The forecast threshold and the baseline estimate. |
| lib/services/sellingInsightService.ts | The plain-language selling guidance. |
| lib/services/profileAnalysisService.ts | The orchestrator that puts the pieces together. |
| lib/services/priceStatistics.ts | leastSquares, mean, roundTo. |
| lib/services/landArea.ts | The single land-area conversion. |
| lib/services/aiNarrativeProvider.ts | The optional AI wording provider. |
| lib/services/analysisToken.ts | The per-profile access token. |

---

## 4. Project Architecture

### 4.1 The big picture

The whole system is three tiers, and each tier can only talk to the tier
below it:

1. **The browser tier** is the React SPA in `frontend/`. It renders screens
   and makes HTTP calls. It has no database driver, no server secrets, and
   no business rules.
2. **The API tier** is the Next.js App Router in `backend/`. It validates
   input, calls a service, and returns JSON. It is the only place where
   Prisma, the database URL, and the provider key exist.
3. **The data tier** is PostgreSQL plus the external data.gov.in feed,
   reached through the provider interface.

Because the browser and the API are different applications, the browser can
only reach the data tier by asking the API. There is no path from the
browser to the database, so a leak in the frontend cannot expose a
credential.

```mermaid
flowchart TB
    subgraph Browser["Browser"]
        UI["React SPA<br/>frontend/ on port 5173"]
    end

    subgraph NextApp["Next.js App Router - backend/ on port 3000"]
        Proxy["proxy.ts<br/>CORS gate and preflight"]
        Routes["Route Handlers<br/>under /api"]
        Services["Service layer<br/>lib/services"]
        Repos["Repositories<br/>lib/db/repositories.ts"]
        Providers["Providers<br/>demo and data.gov.in"]
        AI["Optional AI narrative<br/>lib/services/aiNarrativeProvider.ts"]
    end

    DB[("PostgreSQL<br/>krishi_mandi")]
    Upstream["data.gov.in<br/>mandi price resource"]

    UI -->|"HTTP and JSON"| Proxy
    Proxy --> Routes
    Routes --> Services
    Services --> Repos
    Repos --> DB
    Services --> Providers
    Providers -->|"HTTPS"| Upstream
    Services -.-> AI
```

Read that diagram as a sentence: *the browser asks the API, the API asks the
services, the services ask the database or the provider, and the answer
travels back up the same way.* Nothing skips a layer.

### 4.2 Frontend architecture

The React app follows one-way data flow with four layers.

| Layer | Folder | Rule |
| ----- | ------ | ---- |
| Pages | `frontend/src/pages/` | Compose components. Almost no logic. |
| Components | `frontend/src/components/` | Render props. Reusable and mostly presentational. |
| Hooks | `frontend/src/lib/use*.ts` | Own the requests and the state. |
| Pure helpers | `frontend/src/lib/*.ts` | Plain functions over data. No React, no fetch. |

Two rules make this testable:

- **Hooks own the network.** `useMandiDashboard.ts` holds the filters, the
  page number and the four requests. `useSavedAnalysis.ts` holds the saved
  analysis. A page component never calls `fetch` directly.
- **The pure helpers import nothing from React.** `priceAnalytics.ts`,
  `analysisPresentation.ts` and `farmProfileValidation.ts` are ordinary
  functions over plain data, so the same file can be unit tested with
  `node --test` and, in the case of `farmProfileValidation.ts`, imported by
  a **backend** test as well.

There is one more rule worth naming. Every request in
`useMandiDashboard.ts` stores the key it was made for, and a result is only
used while its key still matches the current filters. That means a slow
answer for the old filters can never overwrite a fast answer for the new
ones. The loading flag is derived during render rather than set from inside
an effect, so there is no frame where the UI shows a spinner for data that
has already arrived.

### 4.3 Frontend-to-backend request flow

```mermaid
sequenceDiagram
    participant F as Farmer
    participant C as React component
    participant H as useMandiDashboard
    participant A as apiClient
    participant P as proxy.ts
    participant R as Route Handler
    participant S as Service
    participant Q as Repository
    participant D as PostgreSQL

    F->>C: picks crop, state, district
    C->>H: applyFilters(next)
    H->>A: fetchPrices(filters, page)
    A->>P: GET /api/mandi-prices?crop=...&limit=12
    P->>P: check Origin against the allowlist
    P->>R: forward the request
    R->>R: parseQuery(priceQuerySchema, request)
    R->>S: listMandiPrices(provider, query)
    S->>Q: read observations
    Q->>D: SQL through Prisma
    D-->>Q: rows
    Q-->>S: observations
    S-->>R: result plus a dataSource block
    R-->>A: 200 with the success envelope
    A-->>H: unwrapped data
    H-->>C: state update
    C-->>F: table, cards and chart
```

Four things in that picture are worth pointing out.

- **`apiClient.ts` is the only place that calls `fetch`.** It builds the
  URL from `VITE_API_BASE_URL`, unwraps the `{ success, data }` envelope,
  and throws a typed `ApiRequestError` carrying the status, the error code
  and the details. Every caller therefore handles failures the same way.
- **`proxy.ts` runs before the route handler.** It is the CORS gate: it
  rejects an unapproved `Origin` with 403 and answers a `OPTIONS`
  preflight with 204.
- **The route handler is deliberately thin.** It parses and validates the
  query, calls one service, and returns the envelope. It contains no
  business rule.
- **The repository is the only thing that knows SQL.** No route handler and
  no service builds a Prisma query itself.

### 4.4 Backend architecture

```mermaid
flowchart LR
    subgraph API["API layer - src/app/api"]
        RH["Route Handler<br/>parse, call, respond"]
        PR["proxy.ts<br/>CORS and preflight"]
    end
    subgraph Domain["Domain layer - lib/services"]
        MS["mandiService"]
        CS["cropService"]
        FPS["farmProfileService"]
        CSS["cropSuitabilityService"]
        TAS["trendAnalysisService"]
        FS["forecastService"]
        SIS["sellingInsightService"]
        PAS["profileAnalysisService"]
    end
    subgraph Data["Data layer - lib/db"]
        RP["repositories.ts"]
        PC["client.ts<br/>Prisma singleton"]
        AD["adapter.ts<br/>PrismaPg"]
    end
    PG[("PostgreSQL")]

    PR --> RH
    RH --> MS
    RH --> CS
    RH --> FPS
    MS --> RP
    CS --> RP
    FPS --> RP
    PAS --> CSS
    PAS --> TAS
    PAS --> FS
    PAS --> SIS
    PAS --> RP
    RP --> PC
    PC --> AD
    AD --> PG
```

The service layer is where the project actually thinks. It is split by
concern so that each file can be unit tested on its own:

| Service | Job |
| ------- | --- |
| `mandiService.ts` | The price, market, history and data-source queries, and their Zod query schemas. |
| `cropService.ts` | The supported-crop catalogue. |
| `farmProfileService.ts` | The farmer profile Zod schema, the land-area conversion, and the provider-matching summary. |
| `cropSuitabilityService.ts` | The rule engine: evaluate, score, rank. |
| `trendAnalysisService.ts` | The observed direction, plus the shared series-cleaning helpers. |
| `forecastService.ts` | The forecast threshold and the baseline estimate. |
| `sellingInsightService.ts` | The plain-language guidance. |
| `profileAnalysisService.ts` | The orchestrator that puts the pieces together. |
| `priceStatistics.ts` | `leastSquares`, `mean`, `roundTo`. |
| `landArea.ts` | The single land-area conversion, used by both the API and the rule engine. |
| `aiNarrativeProvider.ts` | Optional wording only; never a number. |
| `analysisToken.ts` | The per-profile capability token. |

### 4.5 External provider flow

```mermaid
flowchart TB
    REG["getMandiProvider()<br/>registry.ts"]
    DEMO["demoProvider<br/>reads the seeded DEMO rows"]
    GOV["dataGovInProvider<br/>calls the data.gov.in resource"]
    NORM["normalize.ts<br/>strict mapping"]
    ERR["errors.ts<br/>not configured, unavailable,<br/>rate limited, invalid response"]

    REG -->|"mode is demo"| DEMO
    REG -->|"mode is live and configured"| GOV
    REG -->|"mode is live and not configured"| ERR
    GOV --> NORM
    NORM --> OUT["ProviderObservation list<br/>each row carries dataStatus and source"]
    DEMO --> OUT
    GOV -->|"401 or 403, timeout, 429, bad payload"| ERR
```

The important property is that the **failure path does not produce data**.
When the live provider cannot answer, it raises a `ProviderError`; the API
turns that into a `PROVIDER_UNAVAILABLE` or `PROVIDER_RATE_LIMITED`
response. It never quietly returns the seeded rows, because that would show
a farmer a demo price while the screen claimed the data was live.

### 4.6 The analytics pipeline

When a farmer saves a profile, the analysis runs in one direction:

```mermaid
flowchart LR
    P["Saved FarmProfile"]
    R["rankCropsForProfile<br/>the rule engine"]
    C["chooseAnalysisCrop"]
    O["provider.listObservations"]
    M["pickAnalysisMarket"]
    T["analyseTrend"]
    F["buildForecast"]
    N["optional AI narrative"]
    S["buildSellingInsights"]

    P --> R
    R --> C
    C --> O
    O --> M
    M --> T
    T --> F
    T --> N
    F --> S
    N --> S
```

Every arrow is a separate module with a separate test file, and the
orchestrator itself (`profileAnalysisService.ts`) contains no arithmetic. It
decides which crop and which market to look at, and it keeps the honest
failure paths: if the rules cannot be read the whole analysis is
`unavailable`, and if the price records cannot be read the crop suggestions
still stand while the market part says why it is empty (`partial`).

---

## 5. Complete Application Flows

### A. Mandi price dashboard

**Step 1 — the page starts.** `MandiPricesPage.tsx` and
`DashboardPage.tsx` call `useMandiDashboard()`. The hook immediately fires
four requests: `fetchCrops()` for the crop catalogue, `fetchMarkets({})` for
the location filters, `fetchPrices(filters, { limit: 12, offset: 0 })` for
the table, and `fetchDataSources()` for the provider banner.

**Step 2 — the crop is resolved.** The farmer may type a crop. `resolveCropSlug`
in `priceAnalytics.ts` matches the text against the catalogue by slug, by
display name, or by one of the crop's `aliases`. Text that is not in the
catalogue is passed through unchanged, because the upstream data source may
publish commodities this project does not know yet.

**Step 3 — the location filters depend on each other.** The markets list is
fetched **once, without a state filter**. That is deliberate: if the market
list were filtered by the selected state, the state dropdown could only ever
offer the state that was already chosen, and the farmer could not switch to
another one. Instead the options are derived on the client:

| Helper | What it returns |
| ------ | --------------- |
| `stateOptions(markets)` | every distinct state, sorted |
| `districtOptions(markets, state)` | the districts of the chosen state, or all districts when no state is chosen |
| `relevantMarkets(markets, { state, district })` | the markets that match the chosen state and district |

`applyFilters` enforces the dependency in the other direction: changing the
state **clears** the district and the market, and changing the district
**clears** the market. Keeping a market that belongs to another district
would return an empty table with no obvious reason.

**Step 4 — the request is built.** `buildPriceQuery` turns the filters into
a `URLSearchParams`, leaving out every filter that is blank, and adds
`limit` and `offset`. The dashboard uses `PAGE_SIZE = 12` and sends
`offset = page * 12`.

**Step 5 — the backend validates the query.** `parseQuery(priceQuerySchema,
request)` in `lib/api/validation.ts` checks the shape of the request:

- A parameter that appears **more than once** is rejected, because
  `?crop=wheat&crop=rice` is ambiguous and different parsers pick different
  ones.
- `limit` and `offset` go through `boundedIntQuery`. `MAX_PAGE_SIZE` is
  100, `DEFAULT_PAGE_SIZE` is 25, and `MAX_OFFSET` is 10000, so one
  request cannot ask the database for the whole table.
- `from` and `to` go through `isoDateQuery`, which rejects an impossible
  date such as `2026-02-31`.
- The whole set is then validated by the Zod schema `priceQuerySchema`.

**Step 6 — the service asks the provider.** `listMandiPrices(provider,
query)` calls `provider.listObservations`. The service then adds the
`dataSource` block that every list response carries.

**Step 7 — the provider reads the data.** In demo mode the demo provider
asks the repository for the seeded rows (`listPriceRecords`) and **skips any
row that is not labelled `DEMO` with the source `demo-seed`**, logging how
many rows it skipped. In live mode the data.gov.in provider fetches the
resource over HTTPS and normalises each record.

**Step 8 — the database is queried through Prisma.** The repository builds
the Prisma query, including the crop and market relations, the date range,
the ordering and the pagination. The Prisma client is a single instance
(see section 7).

**Step 9 — the answer goes back.** The route handler returns
`jsonOk(result)`, so the body is:

```json
{
  "success": true,
  "data": {
    "observations": [ ... ],
    "pagination": { "limit": 12, "offset": 0, "returned": 12, "total": 42, "truncated": false },
    "dataSource": { "providerId": "...", "mode": "demo", "dataStatus": "DEMO", ... }
  }
}
```

**Step 10 — the screen updates.** `ObservationsTable` renders the rows,
`PriceSummaryCards` shows the minimum, maximum and average modal price of
the rows on screen, and `Pagination` uses `pagination.total` to work out the
page count. While the next page loads, the last known total is kept, so the
page counter never flickers to zero.

**Step 11 — the comparison chart.** When a crop is chosen, a second request
is made with `limit=100` and no market filter, so every matching market
fits on one page. `compareMarkets` then keeps only the observations of that
crop, takes the **newest** observation per market, and sorts the markets by
modal price from high to low. One bar is one market and one price.

**Step 12 — the historical trend.** The trend chart needs a crop **and** a
market, so the hook only requests the series when both are known:
`fetchPriceSeries` calls `GET /api/mandi-prices/history?crop=...&market=...`.
`toChartPoints` then re-checks that the returned series really is that crop
at that market, and returns an **empty array** on a mismatch. That is the
guard that stops a line ever joining two commodities.

### B. Farmer profile submission

**Step 1 — the form.** `FarmProfileForm.tsx` collects the state, the
district, the soil type, the season, the land area and its unit, and
optionally the village or PIN, the irrigation type and the current crop.
There is **no** name, phone number or email field: the profile is about the
land, not about the person, so the database has no such columns.

**Step 2 — client-side validation.** The rules live in
`farmProfileValidation.ts`, which is deliberately free of React so the
backend test file can import the same limits. It checks the required
fields, the value of each dropdown, that the land area is a number inside
the allowed range, and that the PIN is exactly six digits when it is given.
The field-level messages are rendered by the shared `FormField` component.

**Step 3 — the request.** `postJson('/api/farm-profile/analyze', body)` in
`farmProfileApi.ts` posts the JSON body. The browser validates for the
farmer's benefit, but the server validates again regardless.

**Step 4 — server-side validation.** The route handler calls
`parseJsonBody(farmProfileSchema, request)`. That helper checks the
`content-length` header first, reads the body, checks the size again
(`MAX_BODY_BYTES` is 64 kB), and then validates the parsed JSON against the
Zod schema `farmProfileSchema`. The land area limit is
`MAX_LAND_AREA_ACRES = 1000`.

**Step 5 — the access token is created.** `createAnalysisToken()` returns 32
random bytes encoded as base64url, which is 43 characters.
`hashAnalysisToken()` hashes it with SHA-256, and **only the hash** is
written to the database (`FarmProfile.analysisTokenHash`).

**Step 6 — the matching data is summarised.** `summariseMatchingData(
provider, input)` asks the provider how many observations and markets match
the profile. If the provider fails in a recoverable way, the profile is
**still stored** and the reason is recorded as `marketDataUnavailable`,
instead of the whole request failing.

**Step 7 — the profile is stored.** `createFarmProfile` inserts the row in
the `FarmProfile` table.

**Step 8 — the analysis is computed.** `computeProfileAnalysis` runs the
pipeline from section 4.6 and returns a status of `computed`, `partial` or
`unavailable`.

**Step 9 — the response.** The route returns **201 Created** with the
profile, the matching summary, the analysis and the raw
`analysisToken`. The response is sent with `Cache-Control: no-store`,
because it carries a farmer's own details and their access token.

**Step 10 — the browser keeps the token.** The frontend writes the token to
`sessionStorage` under the key `krishi-mandi.analysis-token` and shows the
success state. `sessionStorage` is used rather than `localStorage` so the
token disappears when the tab is closed.

### C. Crop suitability analysis

**Step 1 — the profile reaches the engine.** The orchestrator builds a
`SuitabilityProfile` with only the fields the engine needs.

**Step 2 — the land area is converted.** `toAcres` in `landArea.ts` uses
`ACRES_PER_HECTARE = 2.47105`, because the rule limits are stored in acres
while the farmer may enter hectares. This is the **only** conversion in the
project; both the API and the rule engine call it.

**Step 3 — every factor is checked.** The engine checks five factors, and
each one resolves to one of four statuses:

| Status | Meaning |
| ------ | ------- |
| `matched` | the profile confirms what the rule asks for |
| `not_restricted` | the rule does not constrain this factor at all |
| `unknown` | the factor could not be checked (an optional detail was left blank, or it was recorded as "other") |
| `contradicted` | the profile goes against the rule |

The factors are soil type, season, state, land area in acres, and
irrigation.

**Step 4 — a contradiction removes the crop.** If any factor contradicts
the rule, the crop is moved to `notRecommended` with the reason spelled
out. The exclusion is never silent.

**Step 5 — an unknown factor lowers the score.** If a factor could not be
checked, the crop stays in the shortlist but the factor is counted as
unchecked. **Missing information is never counted as a confirmed match.**

**Step 6 — the score.** The score is the share of the checkable factors
that the profile confirmed:

```text
score = round( matched / (matched + unknown) * 100 )
```

Factors the rule does not restrict (`not_restricted`) are reported but do
not raise the score, because there was nothing to confirm.

**Step 7 — the confidence.** `confidenceFor(matched, unknown)` returns
`high` when nothing was unknown and at least three factors matched,
`medium` when at least three matched but something was unknown, and `low`
otherwise. The frontend words this as "Well matched", "Partly matched" and
"Barely matched".

**Step 8 — the order.** The suggestions are sorted by score descending,
then by confidence (high, medium, low), then by crop name ascending. The
last key makes the order **deterministic**: the same profile always
produces the same list.

**What the score is not.** The score says how much of the *rule* the
profile matched. It is **not** a probability that the crop will succeed,
and it says nothing about yield or profit. The rules are local guidance
stored in the `CropSuitabilityRule` table, and the response says so.

---

### D. Trend analysis and forecasting

These are two different things and the code keeps them apart.

- A **trend** describes what prices that were **actually observed** did.
- A **forecast** is an **estimate** of a future price, produced only when
  there is enough history.

#### The trend

1. **Only the requested series is kept.** `selectUsableObservations` drops
   every observation that belongs to another crop, another market, another
   price unit, or that has a price that is not a positive finite number. A
   row is dropped, never mixed in, so one line always describes one thing.
2. **Duplicate dates are averaged.** `buildDailySeries` groups the
   observations by UTC calendar day, averages the modal prices of each day,
   and sorts the days oldest first. A day reported twice cannot count
   twice.
3. **A straight line is fitted.** `leastSquares` in `priceStatistics.ts`
   returns the slope, the intercept, the R², the residual standard error
   and the number of points.
4. **The direction is read off the line.** The relative change is
   `(slope * lastX) / meanPrice`. If the absolute value is below
   `STABLE_RELATIVE_CHANGE` (0.02, i.e. 2 percent) the result is
   `stable`; otherwise the direction of the line decides `rising` or
   `falling`.
5. **Too little data is reported as such.** Fewer than
   `MIN_TREND_POINTS` (3) points on fewer than `MIN_TREND_DISTINCT_DATES`
   (3) different dates returns `insufficient_data`, because a two-day
   movement is not a trend.

The response also carries the first price, the last price, the mean, the
percentage change, the period covered and the observation count, plus the
`method` string that describes exactly what was done.

#### The forecast

The forecast has a **gate** before it has a formula.

`buildForecast` only produces a number when all four conditions hold:

| Condition | Constant |
| --------- | -------- |
| At least 7 usable observations | `FORECAST_MIN_OBSERVATIONS = 7` |
| At least 5 different observation dates | `FORECAST_MIN_DISTINCT_DATES = 5` |
| At least 7 calendar days of history, counting both ends | `FORECAST_MIN_COVERAGE_DAYS = 7` |
| Exactly one crop, one market, one price unit | enforced by `selectUsableObservations` |

When a condition fails, the result is `status: 'insufficient_data'` with
`pointEstimate: null` and a `reason` that says which condition was
missing. No number is invented. The seeded demonstration data covers 7 days,
so it clears the gate and produces an estimate; the official data.gov.in
feed publishes only the current day for a given market, so a live series
usually holds one observation and does **not** clear it.

When the gate is passed:

1. The x-axis is "days since the first observation" and the y-axis is the
   modal price.
2. `leastSquares` fits the line.
3. The estimate is the line read at `horizonX = lastX + 7`
   (`FORECAST_HORIZON_DAYS`).
4. The band is `1.2816 * residualStandardError`
   (`FORECAST_BAND_MULTIPLIER`, the two-sided 80 percent normal
   multiplier). The lower end is clamped at zero, because a price cannot
   be negative.
5. If the fitted line does not give a positive price at the horizon, the
   result is `insufficient_data` again rather than a number that cannot be
   right.
6. `dataQualityFor` labels the evidence: `low` with fewer than 14
   observations, fewer than 7 days of history, or an R² under 0.3; `medium`
   with fewer than 30 observations or an R² under 0.6; `high` otherwise.

**What the band is not.** The band describes how far the observed prices
normally sat around the fitted line. It is **not** a calibrated prediction
interval: it does not include the uncertainty of the fitted line itself,
and it does not widen the further the line is read beyond the last
observation. The `method` string in the response says exactly this, so a
reader cannot mistake it for a guarantee.

### E. External data provider

**The contract.** `MandiPriceProvider` in
`backend/src/lib/providers/types.ts` is an interface with
`listObservations(query)` and `listMarkets(query)`. It deliberately imports
nothing, so the provider layer never drags Prisma, the network or the
database into the rest of the code. It also carries the honesty flags:
`mode`, `isDemo`, `verifiedLive`, `configured`, `configurationIssue` and
`attribution`.

**The selection.** `getMandiProvider()` in `registry.ts` reads
`MANDI_DATA_PROVIDER_MODE`:

- `demo` (the default) returns the database-backed demo provider. No
  credentials needed.
- `live` returns the data.gov.in provider, which needs
  `MANDI_PROVIDER_API_KEY`.
- **Any other value does not fall back to demo.** It returns an
  "unusable" provider that refuses every read and explains the
  misconfiguration. A wrong setting fails loudly instead of quietly
  showing seeded prices as if they were real.

**The demo provider.** It reads the seeded rows through the repository and
then **skips any row that is not labelled `DEMO` with the source
`demo-seed`**, counting and logging what it skipped. It forces `dataStatus:
'DEMO'` on every record it returns, and its attribution line says
"Demonstration records seeded by this project. Not real market prices."
The demo markets carry no coordinates, so the API can never show an
invented distance.

**The data.gov.in provider.** It reads the resource *Current Daily Price of
Various Commodities from Various Markets (Mandi)*, resource id
`9ef84268-d588-465a-a308-a864a43d0070`, from
`https://api.data.gov.in/resource`, with the API key passed as a query
parameter. Its behaviour is deliberately defensive:

| Concern | What it does |
| ------- | ------------ |
| Paging | The upstream caps a page at 10 records, so it walks the pages and stops at the requested limit. |
| Caching | A page cache with a default TTL of 300000 ms (5 minutes) avoids re-fetching the same page. |
| Rate limiting | A minimum interval of 250 ms between upstream calls. |
| Retries | At most 3 retries with a 500 ms delay. |
| Throttling | A 2000 ms delay after a 429. |
| Timeout | 8000 ms per request. |
| Auth errors | 401 and 403 become `ProviderNotConfiguredError`. |
| Rate limits | 429 becomes `ProviderRateLimitedError`. |

**Normalisation.** `normalize.ts` maps an upstream record onto
`ProviderObservation` with a strict schema. A record that does not fit is
**dropped**, not guessed at. That is what keeps a malformed upstream
response from becoming a fake price.

**Attribution.** Every response carries a `dataSource` block with the
provider id, the mode, the label, the notice and the source URL, so the
interface can say where the numbers came from.

**Failure handling.** A provider failure raises a `ProviderError` with one
of four kinds: not configured, unavailable, rate limited, or invalid
response. The API maps them to `PROVIDER_NOT_CONFIGURED`,
`PROVIDER_UNAVAILABLE` and `PROVIDER_RATE_LIMITED`. **The application never
replaces a failed live request with demo data.** The reason is simple: the
farmer would be shown a demonstration price while the screen claimed the
data was live.

`GET /api/data-sources` makes this checkable. It reports which provider is
active and, in live mode, **probes the upstream with one real request**. A
failed probe is reported as a failed probe; the endpoint never says "ok"
about a source it did not reach.

### F. Farmer profile retrieval and privacy

This is a **capability token**, not an account system.

**Why it exists.** An earlier version had a `GET /api/farm-profile/latest`
endpoint that returned the most recently saved profile to anybody who asked.
On a shared deployment that would expose one farmer's state, district, soil
type and land area to every other visitor. The Phase 9 privacy review
removed that endpoint.

**How the token is generated.** `createAnalysisToken()` in
`backend/src/lib/services/analysisToken.ts` calls
`randomBytes(32)` from `node:crypto` and encodes it as base64url, which
produces exactly 43 characters. The randomness is what makes it
unguessable: there is no ID to enumerate and no relationship between two
tokens.

**Why it is hashed.** `hashAnalysisToken()` computes a SHA-256 hex digest,
and **only the digest** is stored, in
`FarmProfile.analysisTokenHash` (`@unique`, `VarChar(64)`). A copy of the
database therefore cannot be turned back into a working token. The raw
token is returned once, in the 201 response, and after that it exists only
in the browser that asked for it.

**How the browser keeps it.** `analysisTokenStorage.ts` reads and writes
`sessionStorage` under the key `krishi-mandi.analysis-token`.
`sessionStorage` is per tab and is cleared when the tab closes, which is a
better default than `localStorage` for a bearer credential.

**How it is sent.** The token travels in the `X-Analysis-Token` request
header (`ANALYSIS_TOKEN_HEADER = 'x-analysis-token'`), not in the query
string. A URL ends up in browser history, in `Referer` headers and in
server access logs; a header does not.

**How the endpoint validates it.** `GET /api/farm-profile/analysis` does
three things in order:

1. `isAnalysisToken(token)` checks the shape (43 base64url characters).
   A malformed token is rejected with a clear message and never reaches the
   database.
2. The token is hashed and looked up with `findFarmProfileByTokenHash`.
3. If nothing matches, the response is a **404 "not found"**, not a
   separate "unknown token" error, so the response says nothing about which
   tokens exist.

The analysis is recomputed from the current data on every request, so a
stale price is never shown as if it were current.

**Why this is not authentication.** There is no login, no password, no
session, no expiry and no revocation. The token grants read access to one
profile's analysis, and **whoever holds it holds that access**. It is
therefore a *capability* (a key that opens exactly one thing) rather than
an *identity*. It stops casual and accidental disclosure on a shared
deployment; it does not stop a determined attacker who already has the
token. Real authentication is listed as future work in section 13.

---

## 6. API Routes Explained

All the routes live under `backend/src/app/api/`. Every one of them is a
Next.js **Route Handler**: an exported async function named after the HTTP
method.

| Method | Endpoint | Purpose | Input | Output |
| ------ | -------- | ------- | ----- | ------ |
| GET | `/api/health` | Liveness of the API process. | none | `{ status, service, apiVersion, checkedAt, uptimeSeconds, scope, notConnected }` |
| GET | `/api/crops` | The supported-crop catalogue (reference data). | none | `{ crops[], catalogue, provider }` |
| GET | `/api/markets` | Markets and their latest price. | query: `market, state, district, limit, offset` | `{ markets[], pagination, dataSource }` |
| GET | `/api/mandi-prices` | Price observations, filtered and paginated. | query: `crop, market, state, district, from, to, limit, offset` | `{ observations[], pagination, dataSource }` |
| GET | `/api/mandi-prices/history` | The price series for **one** crop at **one** market. | query: `crop` and `market` (both required), optional `from, to` | `{ series{ crop, market, metric, unit, points[], isComplete }, dataSource }` |
| GET | `/api/data-sources` | Which provider is active, and a real probe of the upstream. | none | `{ provider, dataStatus, isDemoData, isLiveData, liveDataAvailable, label, notice, source, upstream, checkedAt }` |
| POST | `/api/farm-profile/analyze` | Validate, store and analyse a farmer profile. Returns the access token. | JSON body: `state, district, soilType, season, landArea, landAreaUnit`, optional `villageOrPin, irrigationType, currentCrop` | **201** with `{ profileId, analysisToken, savedAt, profile, matchingData, analysis{ status, message, cropSuggestions, sellingInsights }, notice }` |
| GET | `/api/farm-profile/analysis` | Read one saved profile back and recompute its analysis. | header: `X-Analysis-Token` | `{ profileId, savedAt, profile, analysis{ status, message, cropSuggestions, sellingInsights }, notice }` |
| GET, POST, PUT, PATCH, DELETE | `/api/[...path]` | JSON 404 for any unknown API path. | any | `{ success: false, error: { code: 'NOT_FOUND' } }` |

Two details in that table are worth reading twice.

- **`/api/health` says only that the API process is alive.** Its response
  contains `scope: 'api-process-only'` and
  `notConnected: ['database', 'mandiDataProvider', 'aiProvider']`. It
  deliberately does **not** claim the database or the external providers are
  healthy, because those are separate questions.
- **`/api/mandi-prices/history` requires both `crop` and `market`.** That
  is the API-level guarantee behind the rule that a chart must never mix
  two commodities or two markets in one line.

### The response envelope

Every response uses the same shape, so a client can write one piece of
unwrapping code.

```json
{ "success": true, "data": { ... } }

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "A human readable explanation.",
    "details": [ { "field": "landArea", "message": "...", "code": "..." } ]
  }
}
```

`jsonOk` and `jsonError` in `backend/src/lib/api/response.ts` build both
shapes, and `toErrorResponse` maps any thrown value onto the error shape.

### Error handling

The error codes are a fixed list in `backend/src/lib/api/errors.ts`:

| Code | Typical status | When it happens |
| ---- | -------------- | --------------- |
| `VALIDATION_ERROR` | 400 | The request body or query failed validation. |
| `NOT_FOUND` | 404 | The endpoint or the resource does not exist. |
| `METHOD_NOT_ALLOWED` | 405 | The path exists but not for that method. |
| `FORBIDDEN` | 403 | The request came from an origin that is not allowed. |
| `PROVIDER_NOT_CONFIGURED` | 503 | The live provider cannot run, for example a missing API key. |
| `PROVIDER_UNAVAILABLE` | 503 | The upstream could not be reached. |
| `PROVIDER_RATE_LIMITED` | 503 | The upstream rate limited us. |
| `INTERNAL_ERROR` | 500 | Anything unexpected. |

`toErrorResponse` never sends a stack trace, a Prisma error message or a
secret to the client. An unexpected error becomes a generic 500 and is
logged **server-side only**. The client gets a code and a sentence.

```text
try {
  ...
} catch (error) {
  return toErrorResponse(error);
}
```

That `try/catch` around every handler is the whole error policy: one
function, one place, no handler that forgets it.

---

## 7. Database and Prisma

### Why PostgreSQL

The data is genuinely relational. A price observation belongs to **one
crop** and **one market**, on **one date**. Crop suitability rules belong
to one crop and are versioned. Saved profiles point at a data source and
carry a token hash. That shape is what a relational database is good at:

- Real **foreign keys**, so an observation cannot exist without its crop and
  its market.
- **Uniqueness constraints** that the application cannot bypass.
- **Indexes** on exactly the columns the filters use.
- **Transactions**, so a related set of writes either lands completely or
  not at all.

SQLite or MongoDB would have been possible, but PostgreSQL is what Prisma
supports best and what the development machine already had, so the project
used it rather than adding a second moving part.

### What Prisma does

Prisma is a **type-safe ORM**. Instead of writing SQL by hand, the project
describes the models in `backend/prisma/schema.prisma`. From that file
Prisma generates:

1. **A typed client** (`@prisma/client`) whose methods mirror the models,
   so `prisma.mandiPriceObservation.findMany` is checked by the compiler.
2. **Versioned migrations** in `backend/prisma/migrations/`, each a folder
   with a SQL file and a `migration_lock.toml`.
3. **A schema language** that enforces required fields, relations, unique
   constraints and indexes declaratively.

In this project, Prisma 7 connects through a **driver adapter**
(`backend/src/lib/db/adapter.ts` wraps `@prisma/adapter-pg`), because
Prisma 7 no longer accepts a plain `datasourceUrl`. The adapter is built
from `DATABASE_URL` and throws a clear message when it is missing.

### The ER diagram

```mermaid
erDiagram
    CROP ||--o{ MANDIPRICEOBSERVATION : "is priced by"
    MARKET ||--o{ MANDIPRICEOBSERVATION : "is traded at"
    CROP ||--o{ CROPSUITABILITYRULE : "has rules"

    CROP {
        string id PK
        string name
        string slug UK
        string_array aliases
        CropCategory category
        DataStatus dataStatus
        string source
    }

    MARKET {
        string id PK
        string name
        string slug UK
        string state
        string district
        string locality
        Decimal latitude
        Decimal longitude
        string source
        DataStatus dataStatus
    }

    MANDIPRICEOBSERVATION {
        string id PK
        string cropId FK
        string marketId FK
        date observedAt
        Decimal minPrice
        Decimal maxPrice
        Decimal modalPrice
        PriceUnit unit
        string source
        DataStatus dataStatus
        datetime fetchedAt
    }

    CROPSUITABILITYRULE {
        string id PK
        string cropId FK
        string ruleVersion
        SoilType_array soilTypes
        Season_array seasons
        IrrigationType_array irrigationTypes
        string_array applicableStates
        Decimal minLandAreaAcre
        Decimal maxLandAreaAcre
        string explanation
        boolean isActive
        DataStatus dataStatus
    }

    FARMPROFILE {
        string id PK
        string state
        string district
        SoilType soilType
        Season season
        Decimal landArea
        LandAreaUnit landAreaUnit
        string villageOrPin
        IrrigationType irrigationType
        string currentCrop
        string dataSourceId
        DataStatus dataStatus
        int matchingObservations
        int matchingMarkets
        boolean matchingIsComplete
        datetime createdAt
        string analysisTokenHash UK
    }
```

`FarmProfile` has no relation to the other tables: it is a standalone
record of one farm's inputs, not a price observation.

### The models in plain words

**`Crop`** — a commodity the platform knows. `name` is the display name,
`slug` is the stable lowercase key, and `aliases` holds the other names
official sources use (for example "Gehun" for wheat), so a farmer's typing
still matches. `@@unique([slug])` makes the slug a real key, not just a
convention.

**`Market`** — a mandi. It has a `slug` (`@@unique`) and a
`@@unique([name, state, district])`, because two markets in different
districts may share a name but one market cannot be listed twice. The
coordinates are **nullable on purpose**: `NULL` means "no verified
coordinates", so the API must not compute or show a distance.

**`MandiPriceObservation`** — one price for one crop at one market on one
day. `@@unique([cropId, marketId, observedAt])` is the important one: the
same observation cannot be stored twice, which is what makes the seed
script safe to run again. The indexes match the queries the app actually
runs: `(marketId, observedAt)` for a history series, `(cropId, observedAt)`
for a crop across markets, plus `dataStatus` and `observedAt`.

**`CropSuitabilityRule`** — the versioned rule set for one crop.
`@@unique([cropId, ruleVersion])` means a crop can have several rule
versions without them colliding, and `ruleVersion` travels with the result
so the UI can say which rules produced a suggestion. The array fields
(`soilTypes`, `seasons`, `irrigationTypes`, `applicableStates`) use
PostgreSQL array columns, and **an empty array means "no restriction on
this factor"** — which is exactly what the rule engine expects.

**`FarmProfile`** — one farmer's inputs. It stores the land area
**together with its unit**, so a number is never read without knowing what
it means. It has **no name, no phone, no email and no coordinates**: the
profile is about the land, not the person. `analysisTokenHash` is
`@unique` and `VarChar(64)`, holding the SHA-256 digest of the access
token. The indexes on `state`, `(district, state)` and `createdAt` match
the lookups the app performs.

### The enums

| Enum | Values |
| ---- | ------ |
| `DataStatus` | `LIVE`, `RECENT`, `DEMO`, `UNAVAILABLE` |
| `PriceUnit` | `RUPEES_PER_QUINTAL`, `RUPEES_PER_KILOGRAM`, `RUPEES_PER_TONNE` |
| `Season` | `KHARIF`, `RABI`, `ZAID`, `WHOLE_YEAR`, `OTHER` |
| `SoilType` | `ALLUVIAL`, `BLACK`, `RED`, `LATERITE`, `SANDY`, `OTHER` |
| `IrrigationType` | `RAINFED`, `DRIP`, `SPRINKLER`, `FLOOD`, `CANAL`, `WELL`, `OTHER` |
| `CropCategory` | `CEREAL`, `PULSE`, `OILSEED`, `VEGETABLE`, `FRUIT`, `CASH`, `SPICE`, `OTHER` |
| `LandAreaUnit` | `ACRE`, `HECTARE` |

`DataStatus` is the honesty mechanism. Every price observation, market,
crop and rule carries one, and the default is `DEMO` — so a row that was
added without an explicit status can never be mistaken for a live price.

### Decimal prices

Prices are stored as `Decimal(12, 2)` and land areas as `Decimal(10, 2)`,
not as floats. A float cannot represent `2040.55` exactly, and a rounding
error in a price is a wrong price. Prisma returns Decimals as
`Decimal.js` objects, so the services convert them to numbers once, at the
boundary, with `Number(...)`.

### Migrations

There are four migrations, applied in order:

| Migration | What it did |
| --------- | ----------- |
| `20260101000000_init` | The initial schema: `Crop`, `Market`, `MandiPriceObservation`, `CropSuitabilityRule` and their enums. |
| `20261030124816_add_farm_profile` | Added the `FarmProfile` model. |
| `20261030125205_add_season_other` | Added `OTHER` to the `Season` enum. |
| `20261107120000_add_farm_profile_analysis_token` | Added `FarmProfile.analysisTokenHash`. |

A migration is a **versioned, reviewable description of a schema change**.
`prisma migrate dev` generates one and applies it; `prisma migrate
deploy` applies the existing ones without generating anything new. That
matters because the database schema and the Prisma models must always
agree, and a migration file is the record that proves how they got there.

### Seed data

`backend/prisma/seed-data.ts` is a **pure module** with the demonstration
records: 6 crops, 6 markets, 6 suitability rules, and 7 daily observations
per crop-market pair across 2026-01-05 to 2026-01-11. The prices are
generated from fixed day factors between 0.92 and 1.08, so the same request
always returns the same numbers. Every record is marked `dataStatus:
'DEMO'` with `source: 'demo-seed'`.

`backend/prisma/seed.ts` **upserts** on the natural keys, so running the
seed twice does not create duplicates and does not fail. That property was
tested, not assumed.

`backend/prisma/verify-seed.ts` reads the live database and checks what is
actually there. `backend/prisma/prune-profiles.ts` removes saved profiles
older than the retention window and **requires `--confirm`** before it
deletes anything.

### Repositories

`backend/src/lib/db/repositories.ts` holds every query in the project:
`listPriceObservations`, `listMarkets`, `listCrops`, `getPriceHistory`,
`listPriceRecords`, `listMarketRecords`, `createFarmProfile`,
`countFarmProfiles`, `findLatestFarmProfile`,
`findFarmProfileByTokenHash` and `listCropSuitabilityRules`.

Two of them exist specifically for the demo provider:
`listPriceRecords` and `listMarketRecords` take a `source` and a
`dataStatus` and are the only path by which seeded rows reach the
application, so the demo provider physically cannot read a non-demo row
through them.

### The Prisma client

`backend/src/lib/db/client.ts` creates **one** client and caches it on
`globalThis` in development:

```text
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

Without the cache, Next.js would create a new connection pool on every
hot reload in development, and PostgreSQL would eventually refuse new
connections. In production the module is loaded once anyway, so the global
is not needed.

---

## 8. Important Code Explained

For each entry: what problem it solves, what it does, how it works, who
depends on it, and why it matters.

### 8.1 The route handlers — `backend/src/app/api/*/route.ts`

**Problem.** HTTP handling, validation and error mapping should not be
repeated eight times.

**What they do.** Each handler parses the input, calls one service, and
returns the envelope.

**How.** A typical handler is this short:

```ts
export async function GET(request: Request): Promise<Response> {
  await connection();
  try {
    const query = parseQuery(priceQuerySchema, request);
    const provider = getMandiProvider();
    const result = await listMandiPrices(provider, query);
    return jsonOk(result);
  } catch (error) {
    return toErrorResponse(error);
  }
}
```

**Who depends on them.** The React app, through `apiClient.ts`. Nothing
else calls them.

**Why it matters.** The `try/catch` around the whole body means a thrown
`ZodError`, a `ProviderError` or a Prisma failure all come out as the same
safe JSON envelope, with no stack trace and no database message in the
response.

`await connection()` deserves a note. It marks the route as
request-dependent, so Next.js never tries to prerender it. It sits
**outside** the `try` block on purpose: during a build it rejects, and that
rejection is the signal that tells Next.js to render the route on demand.

### 8.2 The validation utilities — `backend/src/lib/api/validation.ts`

**Problem.** A TypeScript type is erased at runtime, so nothing stops a
client from posting `{"landArea": -5}`.

**What they do.** Four small helpers that turn untrusted input into typed,
bounded data.

**How.**

- `parseValue(schema, value)` runs `schema.safeParse` and throws a
  `ValidationError` with one detail per issue.
- `parseQuery(schema, request)` collects the query parameters and
  **rejects a repeated key** with a clear message, so
  `?crop=wheat&crop=rice` cannot smuggle a second filter past the
  validator.
- `parseJsonBody(schema, request)` checks `content-length`, reads the body,
  **measures it again** (a chunked request has no content-length, so the
  limit has to be real for every request shape), and then validates the
  parsed JSON. `MAX_BODY_BYTES` is 64 kB.
- `boundedIntQuery({ defaultValue, min, max })` builds the schema for a
  pagination parameter: `limit` is capped at 100, `offset` at 10000.

**Who depends on them.** Every route handler, and every service schema.

**Why it matters.** Because every validation failure produces the same
400 shape, the frontend can map `error.details[]` straight onto its form
fields without special-casing anything.

### 8.3 The response helpers — `backend/src/lib/api/response.ts`

**Problem.** Clients should not have to guess the response shape.

**What they do.** `jsonOk`, `jsonError`, `noStore` and `toErrorResponse`.

**How.** They use the standard `Response` rather than `NextResponse`, on
purpose: that makes the error handling unit testable without booting the
Next.js runtime.

**Who depends on them.** Every route handler.

**Why it matters.** `toErrorResponse` is the single place where an
unexpected error becomes a generic 500 with the real error logged on the
server only. `noStore` is applied to the profile responses, because they
carry personal data and a bearer token.

### 8.4 The Prisma client — `backend/src/lib/db/client.ts`

**Problem.** A connection pool per hot reload will eventually exhaust
PostgreSQL's connection limit.

**What it does.** Creates one client and caches it on `globalThis` in
development.

**How.** `globalForPrisma.prisma ?? new PrismaClient({ adapter })`, and
the result is stored back on the global when `NODE_ENV` is not
`production`.

**Who depends on it.** The repositories, and through them every service that
touches the database.

**Why it matters.** It is the difference between a development session that
survives a hundred edits and one that runs out of connections.

### 8.5 The repositories — `backend/src/lib/db/repositories.ts`

**Problem.** Prisma queries scattered through services would make the data
layer impossible to change and impossible to reason about.

**What they do.** Hold every query in the project behind named functions.

**How.** Each function takes plain arguments and returns plain data, with
the Prisma query built inside it.

**Who depends on them.** The services, and `demoProvider.ts` (through
`listPriceRecords` and `listMarketRecords`).

**Why it matters.** Two things follow. First, a service can be unit tested
without a database. Second, the demo provider is **physically** unable to
read a non-demo row, because the only repository functions it can reach
already filter on `source: 'demo-seed'` and `dataStatus: 'DEMO'`.

### 8.6 The provider abstraction — `backend/src/lib/providers/types.ts`

**Problem.** If the data.gov.in API were called directly from the route
handlers, every later change of source would touch the whole application.

**What it does.** Defines one interface, `MandiPriceProvider`, that every
data source implements.

**How.** The interface has two read methods and a set of honesty flags:
`mode`, `isDemo`, `verifiedLive`, `configured`, `configurationIssue` and
`attribution`. The module **imports nothing**, so the provider layer never
drags Prisma or the network into the rest of the code.

**Who depends on it.** `registry.ts`, `demoProvider.ts`,
`dataGovInProvider.ts`, every service that reads prices, and the
`/api/data-sources` route.

**Why it matters.** It is the reason demo and live data can coexist
without the rest of the code knowing which one answered. The interface
also *forbids* the wrong behaviour in words: "when the upstream source
fails, it raises a `ProviderError` instead of returning fallback rows."

`registry.ts` adds one more rule worth naming: an **unknown** provider mode
does not fall back to demo. It returns an "unusable" provider that refuses
every read and explains the misconfiguration, so a wrong environment
variable fails loudly instead of quietly showing seeded prices as if they
were real.

### 8.7 The crop suitability engine — `backend/src/lib/services/cropSuitabilityService.ts`

**Problem.** "Which crop suits this farmer?" is a judgement call that must
be explainable and repeatable.

**What it does.** Evaluates every rule against the profile, then scores,
confirms and ranks.

**How.** `rankCropsForProfile(profile, rules)` calls `evaluateRule` for each
rule, which checks five factors (`soil`, `season`, `state`, `landArea`,
`irrigation`). Each factor returns `matched`, `not_restricted`, `unknown`
or `contradicted`. A contradiction moves the crop to `notRecommended` with
the reason. Otherwise `score = round(matched / (matched + unknown) * 100)`
and `confidenceFor(matched, unknown)` labels the confidence. The list is
then sorted by score, then confidence, then crop name.

**Who depends on it.** `profileAnalysisService.ts`, and through it the
`/api/farm-profile/analyze` and `/api/farm-profile/analysis` endpoints.

**Why it matters.** The module has **no database, no network and no
React**, so the whole rule engine is unit tested on its own. And the
`RANKING_METHOD` constant is returned with every result, so the API and
the UI describe the ranking in exactly the same words.

### 8.8 The trend module — `backend/src/lib/services/trendAnalysisService.ts`

**Problem.** "Prices are going up" is easy to say and easy to get wrong.

**What it does.** Cleans the series and describes the observed direction.

**How.** `selectUsableObservations` drops rows from other crops, other
markets, other units, or with an impossible price. `buildDailySeries`
averages the observations that share a date and sorts them oldest first.
`analyseTrend` fits a line with `leastSquares` and compares
`(slope * lastX) / meanPrice` with `STABLE_RELATIVE_CHANGE` (0.02).

**Who depends on it.** The trend route, the forecast service and the
profile analysis orchestrator.

**Why it matters.** Two of its exports are shared with the forecast
(`selectUsableObservations`, `buildDailySeries`, `dataStatusFor`,
`daysBetween`), so the trend and the forecast are always computed over
**the same cleaned data**. If they disagreed, the screen would show a
trend and a forecast built on different rows.

`dataStatusFor` is deliberately conservative: a `DEMO` row wins over
everything, and a `RECENT` row (one that came from the provider cache)
beats a `LIVE` one, because part of the series was not fetched during this
request.

### 8.9 The forecast service — `backend/src/lib/services/forecastService.ts`

**Problem.** A number that cannot be justified is worse than no number.

**What it does.** Decides whether an estimate is allowed, then produces a
simple, explainable one.

**How.** The gate comes first: at least 7 observations, at least 5
different dates, at least 7 calendar days, one crop, one market, one unit.
If the gate fails, the result is `status: 'insufficient_data'` with the
exact shortfall listed in `reason` and every numeric field set to
`null`. If it passes, `leastSquares` fits the daily modal prices and the
line is read 7 days past the last observation.

**Who depends on it.** The profile analysis orchestrator.

**Why it matters.** The `FORECAST_METHOD` constant is a paragraph that
explains the calculation, its assumptions, and — importantly — what the
band is **not**. The API returns it with every forecast, so a reader can
see that the range is the typical day-to-day spread around the fitted line
and not a calibrated prediction interval.

### 8.10 The orchestrator — `backend/src/lib/services/profileAnalysisService.ts`

**Problem.** The analysis has six parts that must not fail together.

**What it does.** Runs the pipeline and keeps the honest failure paths.

**How.** `computeProfileAnalysis` reads the rules through the
`SuitabilityRuleSource` **port** (a one-method interface), so the
orchestrator can be tested with a fake and the Prisma client is only
loaded when the rules are really read. It ranks the crops, picks the
analysis crop (the farmer's own crop wins if the rules still suit it,
otherwise the top suggestion), reads the observations, picks the analysis
market (a market in the farmer's own district comes first, then the market
with the most observations, then the market name, which keeps the choice
deterministic), then runs the trend, the forecast, the optional AI
narrative and the selling insights.

**Who depends on it.** Both farmer profile endpoints.

**Why it matters.** The status is the point of this module:

| Status | Meaning |
| ------ | ------- |
| `computed` | The rules and the prices were both read. |
| `partial` | The crop suggestions are fine but the market part is missing, and the message says why. |
| `unavailable` | The rules could not be read, so nothing was produced. |

There is also a **caveat** mechanism. If the chosen market is in a
different district from the farmer's, the insight gets a line saying so
and asking the farmer to check their own market. The app does not quietly
present another district's market as theirs.

### 8.11 The farmer profile form — `frontend/src/components/farm-profile/FarmProfileForm.tsx`

**Problem.** A farmer should not lose a half-filled form because the
network hiccuped, and a server-side error should land on the right input.

**What it does.** Collects and validates the profile, submits it, and
shows the result.

**How.** The component keeps `values`, `errors` and a `status` of
`idle | submitting | success | error`. After the first submit attempt
(`hasSubmitted`), every change re-runs the validation, so the errors
clear as soon as the farmer fixes them. On submit it calls
`validateFarmProfile`; if anything failed it focuses the first invalid
field (found with `querySelector('[aria-invalid="true"]')`) and stops. If
the API answers with a `VALIDATION_ERROR`, each `error.details[]` entry is
mapped back onto the field it names.

**Who depends on it.** `DashboardPage.tsx`.

**Why it matters.** Three details matter:

- **The values are never cleared on failure.** The farmer does not type the
  form again.
- **The token is stored once.** `writeAnalysisToken(response.analysisToken)`
  puts it in `sessionStorage` so the crop suggestions page can read the
  profile back.
- **The success screen shows the real result**, including the analysis
  panel, the data-status badge and the matching counts — not a fixed
  "thank you" message.

The shared `FormField` component provides `TextField`, `SelectField` and
`RadioGroup`, each wiring the label, the hint and the error message to the
input properly, so accessibility comes for free.

### 8.12 The dashboard analytics — `frontend/src/lib/priceAnalytics.ts`

**Problem.** Summaries, comparisons and charts must never mix units or
commodities.

**What it does.** Pure calculations over the data the API already
returned.

**How.**

- `summariseObservations` only adds together observations that share a
  unit, and reports `mixedUnits` when some were left out.
- `compareMarkets` keeps only the observations of the requested crop, takes
  the **newest** observation per market, and sorts by modal price.
- `toChartPoints` re-checks the crop and the market of the returned series
  and returns an **empty array** on a mismatch.
- `resolveCropSlug` matches a typed crop against the catalogue by slug, name
  or alias, and passes unknown text through unchanged.

**Who depends on them.** `useMandiDashboard.ts`.

**Why it matters.** These functions have no React and no network, so they
are unit tested directly, and the safety rules live in one place instead of
being repeated in each component.

### 8.13 The token module — `backend/src/lib/services/analysisToken.ts`

**Problem.** Saved profiles are personal data, and there is no account
system to protect them.

**What it does.** Generates, hashes and checks the per-profile access
token.

**How.** Three small functions:

```ts
export function createAnalysisToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashAnalysisToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function isAnalysisToken(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}
```

**Who depends on them.** Both farmer profile endpoints and
`analysisTokenStorage.ts` on the frontend.

**Why it matters.** The order matters: the token is *generated* in the
route handler, *hashed* immediately, and only the hash is written to
`FarmProfile.analysisTokenHash`. The raw value leaves the server exactly
once, inside the 201 response. `isAnalysisToken` runs **before** the
database query, so junk never reaches the database.

---

## 9. Next.js Concepts Used in This Project

This section separates the Next.js features that carry the **API** from
the ones that exist for the **rendering demonstrations**. Not every
Next.js feature is used here, and the ones that are used are used for a
reason.

### 9.1 The App Router

Next.js 16's App Router is the routing convention used by `backend/`. The
folder structure *is* the route table:

- `src/app/api/health/route.ts` → `/api/health`
- `src/app/api/mandi-prices/history/route.ts` → `/api/mandi-prices/history`
- `src/app/rendering/ssg/page.tsx` → `/rendering/ssg`

`layout.tsx` at `src/app/layout.tsx` is the root layout. It is
deliberately minimal, because the Next.js app is an API service and not the
product UI.

### 9.2 Route Handlers

A **Route Handler** is an exported async function in a `route.ts` file
named after the HTTP method (`GET`, `POST`, ...). It receives a standard
`Request` and returns a standard `Response`.

**This is the opposite of a Server Component.** A Server Component renders
React to HTML. A Route Handler returns HTTP data. The project uses Route
Handlers for all eight API endpoints, and it uses `Response.json()` rather
than `NextResponse` so the error handling can be unit tested without the
Next.js runtime.

### 9.3 Server Components

A **Server Component** is a React component that runs on the server. Its
code never reaches the browser bundle, so it can read environment variables
and server-only modules safely.

The project has exactly one Server Component tree, and it exists for the
framework requirement:

- `src/app/page.tsx` — the index page listing both demonstrations.
- `src/app/rendering/ssg/page.tsx` — the SSG demonstration.
- `src/app/rendering/ssr/page.tsx` — the SSR demonstration.

There is exactly **one** Client Component in the whole Next.js app:
`src/components/ClientCounter.tsx`, imported by the index page to show
that a Client Component can be nested inside a Server Component.

**The product UI is not a Server Component.** It is a separate React + Vite
application, and it never renders on the server at all.

### 9.4 Static Site Generation (`/rendering/ssg`)

**SSG** means the page is rendered **at build time** and the result is
served as a static HTML file. No server work happens when a visitor loads
it.

The implementation in `src/app/rendering/ssg/page.tsx` is a Server
Component that exports:

```ts
export const ensureStatic = 'navigation';
```

Next.js 16 with Cache Components uses `ensureStatic` to mark a route as
statically renderable. The production build output confirms it: `/rendering/ssg`
is listed as **Static**, while `/rendering/ssr` is listed as **Dynamic**.

### 9.5 Server-Side Rendering (`/rendering/ssr`)

**SSR** means the page is rendered on the server **per request**, so the
HTML can depend on the request.

`src/app/rendering/ssr/page.tsx` is a Server Component that exports:

```ts
export const instant = false;
```

and calls `await connection()` from `next/server` inside the component.
`connection()` tells the framework that this component depends on the
request, so it must be rendered at request time rather than at build time.
The build output confirms it: `/rendering/ssr` is **Dynamic**.

### 9.6 Dynamic rendering in the API

Every API route also calls `await connection()`. The reason is the same:
each of these endpoints depends on the request (query parameters, headers,
the database, the provider), so none of them may be prerendered into a
static file at build time.

The build output makes the split visible:

| Route | Rendering |
| ----- | --------- |
| `/`, `/_not-found`, `/rendering/ssg` | Static |
| `/rendering/ssr`, `/api/*` | Dynamic |

### 9.7 `proxy.ts`

In Next.js 16 the middleware file was renamed to `proxy.ts`, and this
project uses it for the CORS gate. `backend/src/proxy.ts` matches
`['/api/:path*']`, so it runs before every API request and nothing else:

- An unapproved `Origin` is rejected with **403**.
- An `OPTIONS` preflight is answered with **204** and the CORS headers.
- The response carries `Vary: Origin`, so a shared cache does not serve one
  origin's response to another.

### 9.8 Environment variables and server-only code

The separation of the two applications is what keeps secrets safe:

| Variable | Where it lives | Why |
| -------- | -------------- | --- |
| `VITE_API_BASE_URL` | `frontend/.env` | Vite only injects `VITE_*` variables into the browser bundle, and this one is only a URL. |
| `DATABASE_URL` | `backend/.env.local` | Read by `backend/src/lib/db/adapter.ts` on the server only. |
| `CORS_ALLOWED_ORIGINS` | `backend/.env.local` | Read by `backend/src/lib/api/env.ts`. |
| `MANDI_DATA_PROVIDER_MODE` | `backend/.env.local` | Read by the provider registry. |
| `MANDI_PROVIDER_API_KEY` | `backend/.env.local` | The data.gov.in key. |
| `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL` | `backend/.env.local` | The optional AI narrative. |

The React app cannot read any of the bottom five, because they are not
`VITE_`-prefixed and they are in the other application entirely.

`backend/src/lib/api/env.ts` also **fails closed*: in production, a
missing or invalid `CORS_ALLOWED_ORIGINS` produces an empty allowlist
(nothing is allowed), and only in development does it fall back to
`http://localhost:5173`.

### 9.9 Cache Components and the React Compiler

`backend/next.config.ts` enables:

```ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
```

`cacheComponents` is the Next.js 16 feature that makes `ensureStatic` and
`connection()` meaningful. `reactCompiler` enables the React Compiler,
which memoises components automatically. The Vite frontend does **not**
use the React Compiler.

### 9.10 What is *not* used

To be accurate about scope: the project does not use Next.js server
actions, the `Image` component, `getServerSideProps` (that is the Pages
Router anyway), API routes from the Pages Router, or middleware rewrites.
The Next.js app is an **API service plus three demonstration pages**, and
that is all it is meant to be.

---

## 10. Security, Validation and Error Handling

### 10.1 Server-side validation with Zod

TypeScript types are erased when the code runs, so nothing stops a client
from posting `{"landArea": -5}`. Zod gives one schema that both validates
the value at runtime and infers the TypeScript type at compile time.

Every untrusted input goes through it: the query schemas in
`mandiService.ts`, the profile body in `farmProfileService.ts`, and the
upstream provider payload in `normalize.ts`.

**What it protects against:** wrong types, out-of-range numbers, impossible
dates, oversized payloads, and repeated query parameters.

**What it does not protect against:** it validates *shape*, not *intent*. A
profile with a real district that has no price records passes validation
and then honestly returns no data.

### 10.2 CORS

`backend/src/proxy.ts` is the gate, and `backend/src/lib/api/env.ts` holds
the allowlist.

- The allowed origins come from `CORS_ALLOWED_ORIGINS` in the backend
  environment. There is **no wildcard**, and no combination of wildcard and
  credentials.
- An unapproved `Origin` is rejected with **403** before the route handler
  runs.
- An `OPTIONS` preflight is answered with **204** and the CORS headers.
  A preflight never reaches a GET-only route, which is why this lives in
  the proxy and not in a handler.
- `Vary: Origin` is set, so a shared cache does not serve one origin's
  response to another.
- The allowed request headers include `Content-Type`, `Authorization`,
  `Accept` and `X-Analysis-Token`.
- **The configuration fails closed.** In production, a missing or invalid
  `CORS_ALLOWED_ORIGINS` produces an **empty allowlist**, which means
  nothing is allowed. Only in development does it fall back to
  `http://localhost:5173`.

### 10.3 Environment variables and API key protection

The provider key, the database URL and the AI key live only in
`backend/.env.local`, which is git-ignored. `backend/.env.example` carries
the variable names with safe placeholders only.

The React app cannot read them, and this is structural rather than a
convention: Vite only injects `VITE_`-prefixed variables into the browser
bundle, and those files are in a different application. The Vite build
bundles only `VITE_API_BASE_URL`.

### 10.4 Error response standardisation

One envelope, one error-code list, one mapper
(`backend/src/lib/api/errors.ts` and `response.ts`). `toErrorResponse`
turns any thrown value into a safe response:

- A known `ApiError` keeps its status, code, message and details.
- Anything else becomes a generic **500 INTERNAL_ERROR** with the sentence
  *"The server could not complete the request. Please try again."*, and the
  real error is written to the **server log only**.

No stack trace, no Prisma error message, no connection string and no
environment value ever reaches the client.

### 10.5 Request body size limit

`parseJsonBody` refuses a body larger than 64 kB. It checks the
`content-length` header first, and then **measures the body again after
reading it**, because a chunked request declares no length at all. The
limit is therefore real for every request shape, and a unit test covers
the streamed case.

### 10.6 Query limits

`boundedIntQuery` caps `limit` at 100 and `offset` at 10000, with a default
page size of 25. A client cannot ask the database for the whole table in
one request.

### 10.7 The capability token

Covered in full in section 5.F. The security properties are:

| Property | How it is achieved |
| -------- | ------------------ |
| Unguessable | 32 bytes from `node:crypto` `randomBytes` |
| Not recoverable from the database | Only the SHA-256 hash is stored |
| Not in URLs or logs | Sent in the `X-Analysis-Token` header |
| Scoped to one profile | The hash is unique per profile and looked up by hash |
| Not enumerable | A malformed token is rejected before any database query |
| Not revealing | An unknown token returns 404, not a distinct "unknown token" error |

### 10.8 `Cache-Control: no-store`

Both profile responses carry it, because a saved profile is personal data
and the response also carries the access token. It is **not** applied to
the public price and catalogue endpoints, which are safe to cache.

### 10.9 Database-level validation

The schema is the last line of defence:

- Foreign keys with `onDelete: Cascade`, so an observation cannot exist
  without its crop and its market.
- `@@unique([cropId, marketId, observedAt])`, so the same observation
  cannot be stored twice.
- `@@unique([slug])` on `Crop` and `Market`, and
  `@@unique([name, state, district])` on `Market`.
- `Decimal` for prices and areas, so no float rounding error can change a
  price.
- The `DataStatus` default is `DEMO`, so a row inserted without an explicit
  status can never look live.
- Nullable coordinates, so a distance can never be computed from an
  unverified position.

The `verify-seed.ts` script actively checks these properties against the
live database, including that the profile table stores **no** name, contact
or coordinate column.

### 10.10 Safe handling of external provider responses

`normalize.ts` validates the upstream payload with a strict schema. A
record that does not fit is **dropped**, not patched up. The live provider
turns a 401 or 403 into "not configured", a 429 into "rate limited", and
times out after 8 seconds. The demo provider **skips any stored row that
is not labelled `DEMO`** and logs how many it skipped.

### 10.11 What this does not protect against

Being honest about the limits:

- **There is no account or login system.** No user accounts, no passwords,
  no sessions, no email verification. The PRD does not ask for them and
  AGENTS.md rules them out of scope.
- **CORS is not authentication.** It tells a browser whether it may *read*
  a response. It says nothing about *who* the caller is, and a non-browser
  client (curl, a script, another server) is not restricted by it at all.
- **The capability token is not an identity.** Whoever holds it holds the
  access. It has no expiry and no revocation.
- **There is no rate limiting on the API itself.** The upstream provider
  is rate limited and retried; the project's own endpoints are not.
- **There is no HTTPS in the repository.** TLS would be terminated by the
  hosting platform in a real deployment.
- **No dependency audit was possible** in the offline environment used for
  the final audit; `npm audit` could not reach the registry.

---

## 11. Testing and Quality Assurance

### 11.1 The commands

Everything is run from the repository root. The root `package.json` is an
npm workspace, so one command drives both applications.

| Command | What it does |
| ------- | ------------ |
| `npm run test` | The backend tests, then the frontend tests. |
| `npm run typecheck` | `tsc` over both applications. |
| `npm run lint` | oxlint on the frontend, ESLint on the backend. |
| `npm run build` | `next build`, then the Vite build. |
| `npm run db:validate` | `prisma validate` on the schema. |
| `npm run db:migrate` | Creates and applies a migration in development. |
| `npm run db:deploy` | Applies the existing migrations (used for the token column). |
| `npm run db:seed` | Runs the idempotent seed script. |
| `npm run db:verify` | Checks the live database against the expected state. |
| `npm run db:prune-profiles` | Removes profiles older than the retention window; needs `--confirm`. |
| `npm run dev:frontend` / `npm run dev:backend` | Starts Vite on 5173 and Next.js on 3000. |

### 11.2 The unit tests

**Backend** — `npm run test --workspace backend` runs:

```text
node --test "src/lib/api/*.test.ts" "src/lib/providers/*.test.ts" "src/lib/services/*.test.ts" "prisma/*.test.ts"
```

That covers the API helpers (validation, the response envelope, CORS
decisions, the environment config), the provider layer (the contract, the
demo provider's skipping rules, the data.gov.in mapping, the error kinds),
the services (the rule engine, the trend, the forecast, the land-area
conversion, the token, the orchestrator), and the Prisma helpers.

**Frontend** — `npm run test --workspace frontend` runs:

```text
node --test "src/lib/*.test.ts"
```

That covers `priceAnalytics.ts` (the summaries, the market comparison, the
chart points, the crop and market resolution) and
`analysisPresentation.ts` (the wording helpers). Both files are pure
functions, so they can be tested without a DOM.

There is no browser test framework in the dependencies, and no test
framework at all — the project uses the **Node.js built-in test runner**
(`node --test`) with `node:assert`. That was a deliberate choice: it keeps
the dependency list short and needs no extra configuration.

### 11.3 The results

These were re-run against the current tree while this guide was written:

| Check | Command | Result |
| ----- | ------- | ------ |
| Backend unit tests | `npm run test` (backend) | **180 passed, 0 failed** |
| Frontend unit tests | `npm run test` (frontend) | **27 passed, 0 failed** |
| Database verification | `npm run db:verify` | **57 PASS, 0 FAIL** |

The database verification is not a mock. `verify-seed.ts` connects to the
live `krishi_mandi` database and checks, among other things, that the
`CropSuitabilityRule` rows exist and are labelled `DEMO`, that the land
area limits come back as numbers, that the profile table has **no** name,
contact or coordinate column, that every stored token hash is a SHA-256
hex digest, that no two profiles share a hash, and that the raw access
token is never stored in any column.

### 11.4 The other checks from the final audit

The Phase 9 and Phase 10 audits (both recorded in `TRACER.md`) also ran:

| Check | How | Result |
| ----- | --- | ------ |
| Type check | `npm run typecheck` | exit 0, both applications |
| Lint | `npm run lint` | exit 0, **0 warnings** (oxlint and ESLint) |
| Production build | `npm run build` | exit 0; Vite emitted 373.64 kB JS / 122.88 kB gzip and 26.03 kB CSS |
| HTTP regression | a 107-assertion run against `next start` with the real database | **0 failures** |
| Browser regression | an 88-assertion headless-Chrome run at 375 / 768 / 1280 px | **0 failures** |
| SSG check | two requests plus the on-disk artifact | the responses were byte-identical and equal to the artifact |
| SSR check | two requests | the output differed on every request |
| CORS configuration | three extra server configurations on separate ports | an unapproved origin was refused, an approved one was granted, and an unusable configuration refused both |
| Secret scan | a scan of every API response | no password, connection string or key was found |

The HTTP and browser harnesses were **temporary verification scripts**,
kept outside the repository so that the working tree holds only project
files. They are not part of `npm run test`.

### 11.5 The build output as a test

The Next.js production build prints a route table, and that table is itself
a check of the rendering design:

| Route | Rendering |
| ----- | --------- |
| `/`, `/_not-found`, `/rendering/ssg` | **Static** |
| `/rendering/ssr`, `/api/crops`, `/api/data-sources`, `/api/farm-profile/analysis`, `/api/farm-profile/analyze`, `/api/health`, `/api/mandi-prices`, `/api/mandi-prices/history`, `/api/markets`, `/api/[...path]` | **Dynamic** |

Every API route is dynamic because it depends on the request. The SSG page
is static because `ensureStatic = 'navigation'` says it must be. The SSR
page is dynamic because it calls `await connection()`.

### 11.6 What is not covered by an automated test

- The **browser** regression run needs a headless Chrome, so it is a
  manual script rather than part of `npm run test`.
- The **live** data.gov.in provider is not exercised by the unit tests,
  because it needs a network and a key. Its mapping and error handling
  are tested against captured records instead, and its real upstream
  behaviour was confirmed with real requests in Phases 5 and 8.
- There is **no load or performance test**.
- `npm audit` could not be run in the offline environment used for the
  audit.

---

## 12. Important Technical Decisions and Trade-offs

### Decision 1 — React + Vite and Next.js as two separate applications

**Reasoning.** The brief asks for a React + Vite frontend as the primary
product UI, and a Next.js App Router backend, plus rendering demonstrations.
The brief also says not to add a second UI.

**Benefits.** A hard boundary between the browser and the server: the
browser physically cannot reach Prisma, the database URL or the provider
key. The CORS story becomes real and testable, because the two apps
genuinely sit on different origins in development. Each app is built with
the tool that suits it: Vite's fast dev server for the SPA, Next.js's
Route Handlers and rendering modes for the service and the demos.

**Trade-offs.** Two dev servers, two build steps, a CORS configuration to
maintain, and no shared code between them (the DTO types are duplicated on
purpose so the frontend cannot import server code). You also lose
Server-Component data fetching for the product UI.

**In a larger system.** A shared package for the DTO types, generated from
one source of truth, would remove the duplication. If the product UI moved
into Next.js entirely, the split would disappear — but then the Vite React
requirement would go with it.

### Decision 2 — PostgreSQL with Prisma

**Reasoning.** The data is relational: an observation belongs to one crop
and one market on one date, and the rules are versioned per crop.
PostgreSQL gives real foreign keys, uniqueness constraints and indexes.
Prisma generates the client from the schema and applies versioned
migrations, which removes hand-written SQL from the application.

**Benefits.** Type-safe queries, versioned schema history, and constraints
the application cannot bypass. `Decimal` storage removes floating-point
rounding from prices.

**Trade-offs.** Prisma adds a code-generation step and a layer between the
code and the SQL. The generated client must be regenerated after a schema
change. Prisma 7 also needs a driver adapter, which is one more thing to
configure.

**In a larger system.** For very large tables or specialised queries,
raw SQL alongside Prisma is normal. A read replica, and caching in Redis
for the hot price reads, would be the next steps.

### Decision 3 — A provider abstraction instead of calling data.gov.in everywhere

**Reasoning.** PRD FR-11 asks for it, and it is simply better design: the
UI, the route handlers and the analytics should not know where a price came
from.

**Benefits.** The demo and live providers are interchangeable. The
rest of the code has no HTTP calls in it at all. New sources are one file
plus a branch in the registry. The interface also carries the honesty
flags (`isDemo`, `verifiedLive`, `configured`), so "is this live?" is
answerable at every layer.

**Trade-offs.** One more abstraction to learn, and the interface has to be
rich enough for both sources (which is why it carries `cropVariety` and
`cropGrade` as nullable fields the demo source never fills).

**In a larger system.** Several live providers, a per-source rate limiter,
and a merge strategy when two sources cover the same market.

### Decision 4 — Demo and live data are separated, and a failed live request never falls back to demo

**Reasoning.** A farmer making a selling decision on a fake price is worse
off than a farmer with no number. The `DataStatus` enum and the demo
provider's "skip anything not labelled DEMO" rule make the separation
enforceable in code rather than a promise in the UI.

**Benefits.** A seeded price can never be presented as live. The
`/api/data-sources` endpoint can honestly report that the upstream was
probed and what it answered. The app is fully usable with no key at all.

**Trade-offs.** In demo mode the app shows very little data, and a
misconfigured deployment fails loudly instead of appearing to work.

**In a larger system.** A visible banner that explains the current mode
more prominently, and a per-market indicator of when the live data was last
refreshed.

### Decision 5 — The crop suitability engine is rule-based

**Reasoning.** A machine-learning model would need training data, would
be hard to explain to a farmer, and would make "why is this crop
suggested?" unanswerable. The rules are stored, versioned data, and the
engine applies them literally.

**Benefits.** Every suggestion comes with a reason and an exclusion
reason. The result is deterministic — the same profile always produces the
same list. The rules can be reviewed and corrected by an agronomist
without touching code. It is fully unit testable.

**Trade-offs.** The rule set is small and hand-written, so it is only as
good as the agronomy behind it. The score is a rule-match percentage, not
a yield estimate, and the engine does not weigh factors against each other
(a state mismatch counts the same as a soil mismatch).

**In a larger system.** Agronomist-validated rules per agro-climatic
region, weighted factors, and eventually a model with the rules kept as a
transparent fallback.

### Decision 6 — Forecasting requires a minimum amount of history

**Reasoning.** A number that cannot be justified is worse than no number.
The threshold (7 observations, 5 dates, 7 days, one crop, one market, one
unit) is documented in the code and returned with every result.

**Benefits.** The application never shows an estimate it cannot defend.
The `insufficient_data` status with its exact shortfall is honest and
actionable. The threshold is a named constant with a test.

**Trade-offs.** Most real requests will not produce a forecast, which can
look like a missing feature to a reviewer. In live mode the official feed
publishes only the current day for a market, so a live series holds one
observation and the forecast is correctly refused.

**In a larger system.** A historical price archive would make the
forecast actually useful. Then a better model (with seasonality, weather
inputs and a proper backtest) would replace the straight line.

### Decision 7 — A capability token instead of an account system

**Reasoning.** The Phase 9 privacy review found that
`GET /api/farm-profile/latest` exposed one farmer's details to any
visitor. The PRD does not ask for accounts, and AGENTS.md rules
authentication out of scope for this project.

**Benefits.** The privacy hole is closed with a small, understandable
mechanism. The raw token is never stored, so a database copy is useless.
The product still has no login, which keeps the scope small.

**Trade-offs.** It is not authentication. There is no expiry, no
revocation, no rate limiting and no identity: whoever holds the token has
the access. A shared computer session could still leak it.

**In a larger system.** Real accounts with sessions, or at minimum token
expiry, a revocation list and a rate limit on the token.

### Decision 8 — Several features intentionally return "insufficient data"

**Reasoning.** The project is judged on being honest about what it knows.
Every place where the code could have guessed answers instead reports the
gap: the forecast without enough history, the trend with fewer than three
dates, the analysis when the rules cannot be read, the profile match when
the provider cannot be reached, and the distance when the coordinates are
not verified.

**Benefits.** The output can always be trusted to mean what it says. The
reason is always attached, so the user knows what is missing.

**Trade-offs.** More empty states to design and more edge cases to test.
Some reviewers read an empty result as an unfinished feature.

**In a larger system.** The gaps become measurable: show the farmer how
many more days of data are needed, and keep collecting them.

---

## 13. Limitations and Future Improvements

### 13.1 Implemented functionality - what genuinely works today

- A **React + Vite product UI** with four routes: the dashboard, the mandi
  price dashboard, the crop suggestions page and the data-sources page,
  wrapped in a responsive shell with a skip link, visible focus and a
  disclaimer.
- A **Next.js API service** with eight live endpoints (/api/health,
  /api/crops, /api/markets, /api/mandi-prices,
  /api/mandi-prices/history, /api/data-sources,
  /api/farm-profile/analyze, /api/farm-profile/analysis) plus a JSON
  404 catch-all, all behind an environment-driven CORS allowlist.
- A **PostgreSQL database** with five Prisma models, four applied
  migrations, a deterministic idempotent seed and a 57-check verification
  script.
- A **mandi price dashboard** with dependent state -> district -> market
  filters, date-range filtering, pagination, a summary panel, a
  cross-market comparison chart and a price trend chart.
- A **farmer profile form** with client-side validation, server-side Zod
  validation, database persistence and a saved analysis.
- A **rule-based crop suitability engine** that ranks crops and explains
  every match, every missing detail and every exclusion.
- A **trend and forecast module** with a documented eligibility threshold
  and an explainable baseline estimate.
- A **provider abstraction** with a working demo provider and a working
  data.gov.in provider, selectable by environment variable, with caching,
  retries and rate-limit handling.
- A **capability-token** privacy mechanism for saved profiles.
- **207 unit tests, 57 database checks, clean lint, clean type check and
  clean production builds**, plus HTTP and browser regression runs.
- Three **Next.js rendering demonstration pages** (/, /rendering/ssg,
  /rendering/ssr).

### 13.2 Current limitations - what is constrained or unavailable today

- **No accounts, no login, no sessions.** A saved profile is protected by
  a bearer token, not by an identity.
- **The token has no expiry and no revocation.** It is valid until the
  profile is deleted.
- **The API itself has no rate limiting.** The upstream provider is rate
  limited; the project's own endpoints are not.
- **The live data source is thin.** The official feed publishes only the
  current day for a given market, so a live series normally holds **one**
  observation and the forecast is correctly refused. The trend usually has
  too little data too.
- **The demo dataset is small**: 6 crops, 6 markets, 6 rules and 7 days of
  observations. It demonstrates the system; it is not a market database.
- **The suitability rules are hand-written**, not agronomist-validated,
  and they cover a small set of crops and states.
- **No verified market coordinates**, so the app shows no distance.
- **The forecast is a straight line.** It has no seasonality, no weather
  input and no backtesting, and its band is not a calibrated prediction
  interval.
- **No HTTPS, no deployment configuration and no monitoring** in the
  repository.
- **The npm audit could not be run** in the offline environment used for
  the final audit, because the registry was not reachable.
- **The HTTP and browser regression harnesses are temporary scripts**, not
  part of `npm run test`, so a fresh clone does not run them.

### 13.3 Possible future improvements - planned, not built

These are **ideas for later**. None of them exist in the code today.

| Improvement | What it would involve |
| ----------- | --------------------- |
| **Real authentication and user accounts** | Accounts with hashed passwords, sessions or short-lived JWTs, password reset, and profiles owned by an account instead of by a token. |
| **Better profile ownership and access control** | Token expiry, a revocation list, rate limiting on the token, and an audit trail of who read which profile. |
| **More historical mandi data** | A scheduled ingestion job that writes the official daily feed into PostgreSQL over time, so real trends and forecasts become possible. |
| **Verified market coordinates** | A curated, sourced list of market coordinates, so a real distance can be shown - with the source and the accuracy stated. |
| **Improved forecasting models** | A model with seasonality and external inputs, a proper backtest, and a calibrated prediction interval instead of a residual band. |
| **Agronomist-validated crop rules** | A rule set reviewed by an agronomist, per agro-climatic region, with weighted factors and a version history the UI can show. |
| **Production monitoring and deployment hardening** | Structured logs and metrics, error tracking, health checks that actually probe the database and the provider, HTTPS, a CI pipeline, and a dependency audit in the build. |
| **More product screens** | A saved profiles list, a price alert, a multilingual UI and a print-friendly price sheet. |
| **A shared types package** | One source of truth for the API DTOs, generated for both applications, so the duplicated types cannot drift. |
| **Offline support** | A service worker and a cached copy of the last price page for areas with no connectivity. |

---

## 14. Interview Preparation - Project-Specific Questions

### 14.1 Architecture and system design

**Q1. Why did you choose two separate frontend/backend applications?**

The brief asked for a React + Vite app as the product UI and a Next.js
App Router backend, so I followed it rather than building one
conventional Next.js app. It also gave a real security boundary: the
React bundle physically cannot reach Prisma or the database URL, because
that code lives in a different application that never runs in the browser.
It made the CORS work meaningful too, since the two apps genuinely run on
different origins. The cost is two dev servers, a CORS config, and some
duplicated types.

**Q2. How does the React frontend communicate with Next.js?**

Over plain HTTP and JSON. The frontend reads `VITE_API_BASE_URL`, builds
the URL, and calls `fetch` through one helper, `apiClient.ts`. That
helper unwraps the standard envelope `{ success: true, data }` or throws
a typed `ApiRequestError` carrying the status, the error code and the
field details. The browser never imports any server module.

**Q3. Walk me through a request from the farmer to the database.**

The component calls a hook, the hook calls the API client, the client
sends the request, `proxy.ts` checks the origin, the route handler
validates the query with Zod, the service calls the provider, the provider
asks the repository, the repository runs a Prisma query, and the result
travels back up as the envelope. Each layer only knows the layer below
it.

**Q4. Why did you split the backend into route handlers, services,
repositories and providers?**

So each part can be tested on its own. The route handlers are thin, so
the business rules live in services that have no HTTP and no React. The
repositories are the only place that knows Prisma. The providers are the
only place that knows where a price came from. That is what let me test
the rule engine and the forecast with plain unit tests.

**Q5. What is the single most important design decision in the project?**

Separating demo data from live data *in the data model*, not just in the
UI. Every record carries a `dataStatus` and a `source`, the demo
provider refuses to serve anything that is not explicitly labelled demo,
and a failed live request is reported as a failure rather than replaced
with seeded rows. That makes "is this real?" answerable at every layer.

### 14.2 React and the frontend

**Q6. How is state managed in the dashboard?**

The hook `useMandiDashboard.ts` owns the filters, the page number and
the requests. Components receive values and callbacks, so the page file
stays a composition of reusable pieces. One detail I am happy to talk
about: every request stores the key it was made for, and a result is only
used while that key still matches the current filters, so a slow answer
for the old filters cannot overwrite a fast answer for the new ones.

**Q7. Why did you use custom hooks instead of a state library?**

The state is small and local to one screen, so Redux or Zustand would
have added a dependency and a concept for no benefit. The hook gives the
same benefit: one place that owns the requests and the loading states.

**Q8. How are the dependent filters implemented?**

Changing the state clears the district and the market; changing the
district clears the market. The options are derived from a single markets
list that is fetched without a state filter, so the state dropdown can
still offer another state. Keeping a market from another district would
return an empty table with no visible reason, which is a bad experience.

**Q9. What is in the `lib` folder, and why is it separate?**

The API clients, the pure calculation helpers and the custom hooks. The
calculation helpers import nothing from React, so they can be tested with
`node --test` with no DOM. `farmProfileValidation.ts` is deliberately
React-free for a specific reason: the backend test imports the same file,
so the client and server limits cannot drift apart.

**Q10. How do you handle loading, empty and error states?**

The shared `StateMessage` component renders the loading, empty and error
states, and every request in the hook exposes a loading flag, an error
message and a `retry` function. The filters are never cleared when a
request fails, so a farmer never loses what they typed.

**Q11. Why did you choose uPlot over Recharts?**

uPlot is roughly 50 kB with no dependencies, and it is built for time
series. Recharts would have pulled in a state manager and several
packages for one line chart. The wrapper also renders a visually hidden
table with the same numbers, so the chart has a text alternative for
screen readers.

### 14.3 Next.js

**Q12. What is the difference between a Route Handler and a Server
Component?**

A Server Component renders React to HTML on the server and ships no
component JavaScript to the browser. A Route Handler is an HTTP endpoint:
it receives a `Request` and returns a `Response`, and it is how this
project serves all eight API endpoints. They are different jobs, and in
this repository the Route Handlers are the product and the Server
Components exist only for the rendering demonstration.

**Q13. How does Next.js decide whether a page is static or dynamic?**

With the route's own exports. The SSG page exports
`ensureStatic = 'navigation'`, which tells Next.js 16 with Cache
Components that the whole route must be prerendered at build time; the
build would fail if request-time work were added. The SSR page calls
`await connection()` from `next/server`, which marks it as
request-dependent. The build output confirms it: `/rendering/ssg` is
listed as Static and `/rendering/ssr` as Dynamic.

**Q14. Why did every API route call `await connection()`?**

The same reason the SSR page does. Each of those endpoints depends on the
request - query parameters, headers, the database, the upstream - so none
of them may be prerendered into a static file at build time. It sits
outside the `try` block on purpose, because during a build the rejection
is the signal that tells Next.js to render the route on demand.

**Q15. What is `proxy.ts` and why did you use it?**

In Next.js 16 the middleware file was renamed to `proxy.ts`. I used it
for the CORS gate because it is the only place that can answer a browser
preflight: an `OPTIONS` request never reaches a GET-only route. The
matcher is `['/api/:path*']`, so it runs before the API and nothing
else.

**Q16. Why is the Next.js app not the product UI?**

The brief says the React + Vite app is the primary UI and that I should
not add a second UI unless the rubric asks for it. The Next.js app serves
the API and hosts three small pages that demonstrate Server Components,
SSG and SSR for the course requirement. They show no market data at all.

### 14.4 Backend and API design

**Q17. Why a single response envelope?**

So a client writes one piece of unwrapping code and can branch on
`success` alone. Every response is `{ success: true, data }` or
`{ success: false, error: { code, message, details } }`, with a fixed
list of error codes. The frontend then has one `ApiRequestError` to
handle rather than a different shape per endpoint.

**Q18. How do you validate input?**

Every route handler parses through the helpers in
`lib/api/validation.ts`. `parseQuery` rejects a repeated parameter, so
`?crop=wheat&crop=rice` cannot smuggle a second filter past the
validator. `parseJsonBody` checks the content-length, reads the body,
checks the size again (a chunked request declares no length), and then
validates the parsed JSON against a Zod schema. `boundedIntQuery` caps
the pagination. The Zod schema is the single source of truth for both
the runtime check and the TypeScript type.

**Q19. How do you keep secrets out of the client?**

By construction. Vite only injects `VITE_`-prefixed variables into the
bundle, and the only one is `VITE_API_BASE_URL`. The database URL, the
provider key and the AI key live in `backend/.env.local`, which is
git-ignored, and that code is in the other application.
`.env.example` has the names and safe placeholders only.

**Q20. Why do the route handlers use the standard `Response` rather than
`NextResponse`?**

So the error handling can be unit tested without booting the Next.js
runtime. The route handlers are thin on purpose: parse, call one service,
return the envelope.

**Q21. What would you change about the API if you had more time?**

I would add cursor-based pagination for the price list, because offset
pagination gets slow on a large table. I would add API versioning at the
route level rather than only in the payload. And I would add a real rate
limiter, because right now the endpoints themselves have none.

---

### 14.5 PostgreSQL and Prisma

**Q22. Why did you use Prisma?**

Because the schema is the source of truth. I describe the five models,
the enums, the relations and the indexes once in `schema.prisma`, and
Prisma generates a typed client from it and applies versioned migrations.
For five models with joins, that is less code and less risk than
hand-written SQL, and the compiler catches a bad field name before the
code runs. The trade-off is a code-generation step and a layer between my
code and the SQL.

**Q23. What is a database migration?**

A versioned, reviewable description of one schema change, stored as SQL
in `prisma/migrations`. `prisma migrate dev` generates one and applies
it; `prisma migrate deploy` applies the existing ones without generating
anything, which is what you run in production. It matters because the
database and the Prisma models must always agree, and the migration
history is the record of how they got there. This project has four: the
initial schema, the farmer profile, the `OTHER` season value, and the
profile access-token hash.

**Q24. How did you make the seed safe to run twice?**

Two things. The seed data lives in a pure module
`prisma/seed-data.ts` with fixed day factors, so the numbers are
deterministic. And `prisma/seed.ts` **upserts** on the natural keys
instead of inserting, so a second run updates the same rows rather than
creating duplicates. The database also enforces it: the observation table
has a unique constraint on crop, market and date. I tested it by running
the seed twice and checking the counts did not change.

**Q25. Why store prices as `Decimal` and not as a float?**

Because a float cannot represent `2040.55` exactly, and a rounding error
in a price is a wrong price. Prisma stores them as `Decimal(12, 2)`, and
the services convert to numbers once, at the boundary. Land areas use
`Decimal(10, 2)` for the same reason.

**Q26. Why does the profile table have no name, phone or email column?**

Because the product needs the land, not the person. The profile is used to
match markets and rank crops, and none of that needs an identity. It also
means there is less personal data to protect. The database verification
script actively checks that no such column exists.

### 14.6 Data providers and integration

**Q27. How does the provider abstraction work?**

`MandiPriceProvider` is an interface with two read methods and a set of
honesty flags. The module imports nothing, so it never drags Prisma or
the network into the rest of the code. The registry picks an
implementation from an environment variable: the demo provider reads the
seeded rows, the data.gov.in provider calls the official resource, and an
unknown value produces an "unusable" provider that refuses every read
rather than falling back to demo. Everything above the interface - the
services, the route handlers, the UI - is identical in all three cases.

**Q28. What are the limits of the government API?**

The official data.gov.in resource publishes the **current** day for a
given market. That means a live series usually holds one observation, so
the trend has too little data and the forecast threshold is not met. The
upstream also caps a page at 10 records, so paging is needed, and it needs
a per-user API key. The upstream can return 401 or 403 for a bad key and
429 when it is busy, which is why the provider retries, throttles and
reports those as distinct errors.

**Q29. How does the live provider handle caching and rate limits?**

A page cache with a five-minute TTL so the same page is not re-fetched, a
minimum interval of 250 ms between upstream calls, at most three retries
with a 500 ms delay, a two-second delay after a 429, and an eight-second
timeout per request.

**Q30. Why does a failed live request not fall back to demo data?**

Because the farmer would be shown a demonstration price while the screen
claimed the data was live. That is the exact failure the whole
data-status design exists to prevent. Instead the failure is surfaced as
`PROVIDER_UNAVAILABLE` or `PROVIDER_RATE_LIMITED`, and in the profile
analysis the crop suggestions still stand while the market part says why
it is empty.

### 14.7 Crop suitability and forecasting

**Q31. How is crop suitability calculated?**

The land area is converted to acres, because the rule limits are stored in
acres and the farmer may enter hectares. Then five factors - soil type,
season, state, land area and irrigation - are checked against each rule.
Each factor ends up `matched`, `not_restricted`, `unknown` or
`contradicted`. A contradiction removes the crop and the reason is
listed. Otherwise the score is
`round(matched / (matched + unknown) * 100)`, so a detail the farmer did
not give lowers the score instead of counting as a match. The list is
sorted by score, then confidence, then crop name, so the same profile
always produces the same order.

**Q32. Is the suitability score a probability of success?**

No, and this is important. It is the share of the *rule* that the profile
confirmed. It says nothing about yield, profit or the weather. The rules
are local guidance stored in the database, and the API returns the rule
version and the ranking method so the result can be understood rather
than trusted.

**Q33. How does linear regression work in your forecasting service?**

`leastSquares` fits a straight line through the daily modal prices. For
n points it computes the slope and the intercept from the means of x and
y, and also returns R-squared and the residual standard error. The
forecast is that line read seven days beyond the last observation, and
the range around it is the estimate plus or minus 1.2816 times the
residual standard error, which is the typical day-to-day spread of the
observed prices around the line. The lower bound is clamped at zero
because a price cannot be negative.

**Q34. Why is the band not a prediction interval?**

Because it leaves out the uncertainty of the fitted line itself and it
does not widen the further the line is read beyond the last observation.
It describes the observed spread, not a bound on the future. The method
string that ships with every forecast says exactly that, and the UI words
the label as "Good evidence" rather than "high confidence", because it
describes the evidence, not the certainty of the outcome.

**Q35. Why do you sometimes return insufficient data?**

Because a number that cannot be justified is worse than no number. The
forecast needs at least 7 observations on 5 different dates covering 7
days of one crop at one market in one unit. The trend needs 3 points on 3
different dates. When the condition fails, the response says exactly
which condition was missing, so the user knows what is absent. It is the
same principle that stops a failed live request from becoming a demo
price.

### 14.8 Security and privacy

**Q36. How does the capability-token mechanism protect farmer profiles?**

Each profile gets a 32-byte random token, base64url encoded to 43
characters. Only its SHA-256 hash is stored, in
`FarmProfile.analysisTokenHash`, so a copy of the database cannot be
turned back into a working token. The raw token is returned once, in the
201 response, and the browser keeps it in `sessionStorage`. It travels
in the `X-Analysis-Token` header, not in the URL, so it does not end up
in browser history or access logs. The token is shape-checked before it
is hashed, and an unknown token returns 404 rather than a distinct error.

**Q37. Why is CORS not authentication?**

CORS tells a browser whether it may *read* a response. It says nothing
about *who* is asking, and it does not apply at all to curl, a script or
another server. It is a browser-side policy, not an identity system. That
is exactly the bug the Phase 9 review found: a
`GET /api/farm-profile/latest` route returned the last saved profile to
anybody who asked, because CORS was never going to protect it.

**Q38. What does the project *not* have?**

No user accounts, no login, no sessions, no password hashing, no email
verification, no role-based access control, no API-level rate limiting,
and no token expiry or revocation. The capability token is a key that
opens one thing, not an identity. I would add real accounts before
deploying this publicly.

**Q39. How do you keep a personal profile out of caches?**

Both profile responses carry `Cache-Control: no-store`, because they
contain the farmer's details and the access token. The public price and
catalogue endpoints are safe to cache, so the header is set on the
personal responses rather than on every response.

**Q40. How do you avoid leaking internal details in errors?**

`toErrorResponse` is the only place that turns an exception into a
response. A known `ApiError` keeps its safe status, code and message.
Anything else becomes a generic 500 with a fixed sentence, and the real
error is logged on the server only. So a Prisma error or a stack trace
never reaches the client.

### 14.9 Testing and deployment

**Q41. How do you test this project?**

Three layers. Node's built-in test runner covers the pure logic: 180
backend tests over the API helpers, the providers, the services and the
Prisma helpers, and 27 frontend tests over the calculation and wording
helpers. `npm run db:verify` runs 57 checks against the **live**
database, including that the token hashes are real SHA-256 digests and
that the raw token is stored nowhere. Then `npm run typecheck`,
`npm run lint` and `npm run build`. The final audit also ran a
107-assertion HTTP regression against the production build and an
88-assertion headless-browser run at three screen widths.

**Q42. Why the Node test runner instead of Jest or Vitest?**

It needs no dependency and no configuration, and both applications are
TypeScript that Node can strip types from directly. The pure helpers have
no DOM dependency, so no browser environment was needed. If the frontend
grew component tests, I would add Vitest and a DOM environment at that
point.

**Q43. What would you change before deploying this application in
production?**

Four things. First, **real authentication** with accounts and sessions
instead of a bearer token, plus token expiry and revocation. Second, a
**rate limiter** on the API, which does not have one today. Third, **real
monitoring**: structured logs, error tracking, and a health check that
actually probes the database and the provider instead of reporting only
that the process is alive. And fourth, **TLS and a deployment pipeline**
with a CI build and a dependency audit, which I could not run in this
offline environment.

**Q44. How would you scale it?**

The read path is the pressure point: the price list is filtered and
paginated against a table with indexes on market, crop, date and status,
so it should hold up. If it did not, I would add a Redis cache in front
of the hot price reads and switch the price list to cursor pagination.
The write path - ingesting the official daily feed - should become a
scheduled job writing into PostgreSQL, which would also solve the real
limitation: the official feed only publishes the current day, so there is
no history to forecast from until somebody stores it.

**Q45. How did you verify that the SSG and SSR pages really behave
differently?**

Two ways. The production build prints a route table, and it lists
`/rendering/ssg` as Static and `/rendering/ssr` as Dynamic. And at
runtime, two requests for the SSG page returned byte-identical HTML that
matched the artifact on disk, while two requests for the SSR page
returned different output each time, because it includes a fresh
timestamp.

**Q46. If you had one more week, what would you build?**

The scheduled ingestion job for the official feed. Almost every other
limitation in the project - thin live data, missing trends, refused
forecasts - comes from the same root cause: nobody is storing history.
With a month of stored daily prices, the existing trend and forecast code
would start producing real answers, and the demo would become a genuine
product.

---

## 15. How to Explain This Project in an Interview

### A. 30-second introduction

"I built a full-stack platform that helps Indian farmers decide what to
plant and when to sell. A farmer enters their state, district, soil type,
season and land size, and the app ranks the crops that suit that land,
explaining every match and every exclusion, and shows the observed mandi
price trend for their area. The frontend is React with Vite; the backend
is a Next.js App Router API service with PostgreSQL and Prisma behind it,
and it can read prices either from seeded demo data or live from the
Government of India's data.gov.in feed, with the source and freshness
labelled on everything."

### B. 1-2 minute explanation

"**The problem.** Mandi prices are published daily but spread across
hundreds of markets, so a farmer cannot easily answer two questions:
which crop suits my land, and is now a good time to sell?

**The solution.** The app takes a short farm profile and turns it into an
explanation: ranked crop suggestions with reasons, and selling-period
insights built only from prices that were really observed. The rule
throughout is that the app never invents a price. If there is not enough
history for a forecast, it says 'insufficient data' instead of showing a
number.

**The architecture.** It is two applications, not one. The React + Vite
app in `frontend/` is the only user interface; the Next.js App Router
app in `backend/` is an HTTP API service plus three small pages that
demonstrate Server Components, SSG and SSR for the course requirement.
They talk over plain HTTP and JSON. The split gives a hard security
boundary - the browser physically cannot reach Prisma or the database URL
- and it makes the CORS work real, because the two apps really do run on
different origins.

**The stack.** React 19 and Vite 8 on the front, TypeScript throughout,
Next.js 16 on the back, PostgreSQL 18 with Prisma 7 for persistence, Zod
for validation, and uPlot for the charts. No state library, no chart
framework, no test framework - the Node built-in test runner covers
everything.

**The features.** A mandi price dashboard with dependent state, district
and market filters, pagination, a market comparison chart and a price
trend chart. A farmer profile form that validates on the client and again
on the server, stores the profile in PostgreSQL, and returns the analysis.
A rule-based crop suitability engine. A trend and forecast module with a
documented threshold. A provider abstraction that lets the whole app run
on demo data with no key at all.

**What I find most interesting technically.** The data honesty design.
Every record carries a `dataStatus` and a `source`. The demo provider
physically refuses to serve any row that is not labelled demo. A failed
live request is reported as a failure rather than replaced with seeded
rows, because a farmer making a selling decision on a fake price is worse
off than one with no number. And the forecast returns
`insufficient_data` until there is enough history to justify it.

**One thing I got wrong and fixed.** An earlier version had a
`GET /api/farm-profile/latest` endpoint that returned the last saved
profile to anybody who asked - on a shared backend that exposed one
farmer's details to every other visitor. I replaced it with a
per-profile capability token: 32 random bytes, only the SHA-256 hash
stored, and the token travels in a header so it never lands in a URL or
an access log. It is not authentication - there are still no accounts -
but it closes the hole without inventing a login system the project did
not need."

### C. Technical deep-dive follow-ups

These are the three parts an interviewer is most likely to ask you to
elaborate on. Have the code open if you can.

**1. "Your app predicts prices. How do you make sure it is not making
things up?"**

There are three separate guarantees. First, the data layer: every
observation has a `dataStatus` enum and a `source`, and the demo
provider only ever serves rows labelled `DEMO` with the source
`demo-seed`. Second, the provider layer: the registry never falls back
to demo when the live source fails - an unknown mode produces a provider
that refuses every read, so a misconfiguration fails loudly. Third, the
analytics layer: the forecast has a gate before it has a formula - 7
observations, 5 dates, 7 days, one crop, one market, one unit - and if
the gate fails the response is `insufficient_data` with the exact
shortfall listed. And the band around the estimate is described in the
method string as the observed spread around the fitted line, explicitly
not a calibrated prediction interval.

**2. "Explain the crop suitability engine. How does it produce a
ranking?"**

The rules live in the database as versioned rows, one per crop, and the
logic lives in one pure module with no database and no React. For each
rule and the farmer's profile it checks five factors - soil, season,
state, land area in acres, and irrigation - and each factor resolves to
one of four statuses: `matched`, `not_restricted`, `unknown` or
`contradicted`. A contradiction removes the crop from the shortlist and
the reason is shown. A factor that could not be checked, because the
farmer left an optional detail blank, keeps the crop but counts as
unchecked, so the score is `matched / (matched + unknown)`. Missing
information is never treated as a match. The final order is score, then
confidence, then crop name, so the same profile always gives the same
list. The important framing is that this is a rule-match percentage, not
a probability of a good harvest.

**3. "What is the most interesting engineering problem you solved?"**

The two-app split and the privacy hole it exposed. Because the frontend
and the backend are separate origins, I had to configure CORS properly
from an environment allowlist - an explicit list, no wildcard, and a
configuration that fails closed in production. Then the audit found that
`GET /api/farm-profile/latest` returned the most recently saved farmer
profile to anybody who asked. CORS was never going to stop that, because
CORS only controls what a browser will let a page read; it says nothing
about who the caller is, and it does not apply to a script at all. The
fix was a capability token instead of a login system: 32 random bytes,
base64url encoded, with only the SHA-256 hash stored in
`FarmProfile.analysisTokenHash`, so a leaked database copy cannot be
turned back into a working token. The raw token is returned once, the
browser keeps it in `sessionStorage`, and it travels in the
`X-Analysis-Token` header rather than in a query string. Unknown tokens
return 404 so the response reveals nothing about which tokens exist, and
malformed tokens are rejected before any database query. I also added
`Cache-Control: no-store` to the personal responses. I would be honest
in the interview that this is not authentication - there is no identity,
no expiry and no revocation - and that real accounts are the next step.

---

## 16. Key Concepts to Revise

### React

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Components, props and state | The whole UI is composed this way. |
| **Essential** | Hooks: useState, useEffect, useMemo, useCallback, useRef | The dashboard's whole data flow runs through useMandiDashboard. |
| **Essential** | Effects and their cleanup | The requests use a cancelled flag so an unmounted component does not set state. |
| **Essential** | Controlled inputs and form events | The profile form is fully controlled. |
| **Important** | Lifting state up | The filter state lives in the hook, not in the filter bar. |
| **Important** | Derived state versus stored state | The summary and the chart points are useMemo calculations over data that already arrived. |
| **Important** | Conditional rendering and list keys | Every list and every loading, empty and error state. |
| **Important** | React Router | The four routes and the catch-all page. |
| **Additional** | Refs for DOM access | focusFirstInvalid finds the first invalid field with a ref. |
| **Additional** | Accessibility: labels, aria-invalid, aria-live, focus order, landmarks | Checked in the Phase 9 audit. |

### TypeScript

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Type annotations and inference | Every file is TypeScript with strict mode on. |
| **Essential** | Unions and literal types | DataStatusValue, PriceUnitValue, TrendDirection. |
| **Essential** | unknown and type narrowing | toErrorResponse(error: unknown) and isProviderError. |
| **Essential** | Interfaces and type aliases | The provider contract and every DTO. |
| **Important** | Generics | parseValue<T>, parseQuery<T>, getJson<T>. |
| **Important** | readonly properties and as const | PROVIDER_MODES and the provider's immutable flags. |
| **Important** | Optional properties and the nullish coalescing operator | Nullable database fields everywhere. |
| **Important** | Type guards with the is syntax | isAnalysisToken(value): value is string. |
| **Additional** | satisfies, mapped types, conditional types | Used sparingly; know what they are. |

### Next.js

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | App Router folder conventions | app/, page.tsx, route.ts, layout.tsx. |
| **Essential** | Route Handlers | All eight API endpoints. |
| **Essential** | Server versus Client Components | The Next.js demos and the boundary in the codebase. |
| **Essential** | use client | The single Client Component, ClientCounter. |
| **Important** | Dynamic versus static rendering | The route table in the build output. |
| **Important** | await connection() | The SSR page and every API route. |
| **Important** | ensureStatic = 'navigation' | The SSG page. |
| **Important** | proxy.ts, formerly middleware | The CORS gate and the preflight. |
| **Important** | cacheComponents, partialPrefetching, reactCompiler | next.config.ts. |
| **Additional** | Route groups, parallel routes, server actions | **Not used here** - be able to say so. |

### HTTP and REST APIs

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | GET and POST, and the meaning of each | The two methods the product uses. |
| **Essential** | Status codes: 200, 201, 204, 400, 403, 404, 500, 503 | Used deliberately across the API. |
| **Essential** | Request headers and response headers | Origin, X-Analysis-Token, Content-Type, Cache-Control, Vary. |
| **Essential** | Query parameters and URL encoding | URLSearchParams on both sides. |
| **Essential** | The CORS preflight (OPTIONS) | Answered in proxy.ts. |
| **Important** | JSON request and response bodies | And the application/json content type. |
| **Important** | Pagination with limit and offset | Bounded by boundedIntQuery. |
| **Important** | Idempotency | The seed upserts; the POST is not idempotent by design. |
| **Important** | Caching headers | no-store on the personal responses. |
| **Additional** | ETags, conditional requests, HTTP/2 | Not used; worth knowing. |

### Node.js

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Modules, imports and exports with explicit extensions | ES modules with .ts extension imports. |
| **Essential** | The node:crypto API | randomBytes and createHash for the token. |
| **Essential** | process.env | Every configuration read. |
| **Essential** | The node --test runner and node:assert | The whole test suite. |
| **Important** | --experimental-strip-types | How the Prisma scripts run TypeScript directly. |
| **Important** | The event loop and async/await | Every request path. |
| **Important** | globalThis | The Prisma client cache. |
| **Important** | Streams and chunked requests | The body size limit is checked after reading. |
| **Additional** | Worker threads and clustering | Not used; a scaling answer. |

### PostgreSQL

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Tables, columns, primary keys and foreign keys | The five models and their relations. |
| **Essential** | UNIQUE constraints | unique(cropId, marketId, observedAt) and unique(slug). |
| **Essential** | Indexes and why they matter | The four indexes on the observation table. |
| **Essential** | Joins and relation loading | include in the Prisma queries. |
| **Important** | Numeric types and DECIMAL | Prices and land areas. |
| **Important** | Enums | Seven of them. |
| **Important** | Arrays | aliases, soilTypes, applicableStates. |
| **Important** | Transactions and cascades | onDelete: Cascade. |
| **Additional** | Views, EXPLAIN and partitioning | Not used; useful for a scale question. |

### Prisma

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | The schema file and the model syntax | Five models and seven enums. |
| **Essential** | The generated client and its typed methods | prisma.mandiPriceObservation.findMany. |
| **Essential** | create, findMany, findUnique, upsert, count | Used throughout the repositories. |
| **Essential** | Relations, include, select and where | Every repository query. |
| **Essential** | Migrations, and migrate dev versus migrate deploy | Four migrations. |
| **Important** | The @@unique, @@index, @id and @default vocabulary | The constraint language. |
| **Important** | The driver adapter in Prisma 7 | PrismaPg in lib/db/adapter.ts. |
| **Important** | Prisma Studio | npm run db:studio. |
| **Additional** | Raw SQL, middleware and client extensions | Not used; know the vocabulary. |

### Authentication and security

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | What CORS is and what it is **not** | A headline question. |
| **Essential** | The preflight and the Origin header | Handled in proxy.ts. |
| **Essential** | Allowlists, and why a wildcard plus credentials is unsafe | CORS_ALLOWED_ORIGINS. |
| **Essential** | Server-side validation as the real boundary | Zod on every input. |
| **Essential** | The hash versus plaintext principle | SHA-256 on the token. |
| **Essential** | Unguessable random tokens | randomBytes(32). |
| **Important** | Capability tokens versus session tokens | The design in this project. |
| **Important** | Secrets in environment variables, and .gitignore | .env.local versus .env.example. |
| **Important** | Cache-Control: no-store for personal data | The profile responses. |
| **Important** | Request body size limits and query bounds | 64 kB, 100 records, offset 10000. |
| **Important** | Not leaking internals in errors | toErrorResponse. |
| **Additional** | HTTPS, password hashing, MFA, CSRF and SameSite cookies | Not implemented; know them for the deployment answer. |

### Data structures and algorithms used in the analytics

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Map for grouping | Grouping observations by market, and by date. |
| **Essential** | Array.filter and Array.reduce | Cleaning the series, computing the mean and the sum. |
| **Essential** | Sorting with a comparator | Ranking the crops, sorting the markets by price. |
| **Essential** | Set-like deduplication | The distinct state and district lists. |
| **Important** | Map keyed lookup in a single pass | The newest observation per market. |
| **Important** | Stable tie-breaking in a sort | Score, then confidence, then name. |
| **Important** | Pagination arithmetic | offset = page * PAGE_SIZE. |
| **Additional** | Binary search, heaps and graphs | Not used; be ready to say so. |

### Linear regression and statistical concepts

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Least squares: the line that minimises the sum of squared errors | leastSquares. |
| **Essential** | Slope and intercept, and what the fitted line means | The forecast reads the line at day +7. |
| **Essential** | Residuals and the residual standard error | The width of the band. |
| **Essential** | R-squared | The data-quality label. |
| **Essential** | A trend versus a forecast | A trend describes the past; a forecast estimates the future. |
| **Important** | Why the band is not a prediction interval | A key honesty point. |
| **Important** | Mean, median, range, and why a mean needs a common unit | The summary cards. |
| **Important** | Standard deviation and the 80 percent normal multiplier, 1.2816 | The band. |
| **Important** | Sample size and why small samples are weak evidence | The 7-day threshold and the "weak evidence" label. |
| **Additional** | Seasonality, autocorrelation, backtesting and cross-validation | Not implemented; the improvement answer. |

### Testing and deployment

| Priority | Concept | Why |
| --- | --- | --- |
| **Essential** | Unit, integration and end-to-end testing | Three layers in this project. |
| **Essential** | node --test, node:assert, and what a test asserts | The whole suite. |
| **Essential** | Linting, type checking and building as quality gates | npm run lint, npm run typecheck, npm run build. |
| **Essential** | npm workspaces and running a script in one workspace | The monorepo commands. |
| **Important** | Testing the error paths, not just the happy path | The validation and provider failure tests. |
| **Important** | Testing the live database, not just mocks | npm run db:verify. |
| **Important** | What the build output tells you | The static and dynamic route table. |
| **Important** | Environment variables in deployment | Per environment, never committed. |
| **Important** | A health endpoint and what it should claim | /api/health says process-only, honestly. |
| **Additional** | CI pipelines, containers, hosting platforms and npm audit | Not set up; part of the deployment answer. |

---

## Closing Note

This guide describes the project **as the code stands**. Where something is
planned but not built, it says so. Where a check could not be run in this
environment, it says that too. If you change the code, update the
corresponding section here so the document stays a description of the
repository and not of an intention.

