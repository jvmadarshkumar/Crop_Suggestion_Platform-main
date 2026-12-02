# Project Guide: Krishi Mandi Price Prediction & Crop Suggestion Platform

> A comprehensive, beginner-friendly guide to understand, revise, and explain this full-stack project.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Folder Structure](#3-project-folder-structure)
4. [Project Architecture](#4-project-architecture)
5. [Complete Application Flow](#5-complete-application-flow)
6. [Important Features](#6-important-features)
7. [Database and Prisma](#7-database-and-prisma)
8. [Important Code Explained](#8-important-code-explained)
9. [Interview Preparation](#9-interview-preparation)
10. [How to Explain This Project in an Interview](#10-how-to-explain-this-project-in-an-interview)
11. [Key Concepts to Revise](#11-key-concepts-to-revise)

---

## 1. Project Overview

### What is this project?

**Krishi Mandi Price Prediction & Crop Suggestion Platform** is a web application built to help Indian farmers make smarter crop and selling decisions.

A farmer visits the website, fills in a simple form about their farm (state, district, soil type, season, land size, irrigation method), and the platform:

- Shows **mandi (market) prices** for crops with historical trends
- Suggests **which crops to grow**, ranked by how well they match the farmer's land and season
- Gives **selling insights**: is the price rising, falling, or stable? Is there enough data to estimate a future price?
- Always **labels data clearly**: is it real data, demo data, or unavailable?

### Core Design Principles

- **Never lie**: Demo data is always labeled as demo. No fake live prices. No guaranteed profit claims.
- **Always explain**: Every crop suggestion comes with a reason. Every forecast shows its method.
- **Fail safely**: If the data source is down, the app says so instead of showing fake data.
- **Privacy first**: No name, phone, or GPS is collected. Only farm details needed to match markets.

### What is Implemented (Completed Features)

- ✅ Farmer profile form with browser and server-side validation
- ✅ Crop suitability ranking engine (rule-based)
- ✅ Mandi price dashboard with filters, pagination, and charts
- ✅ Historical price trend analysis
- ✅ Price forecast (only when enough data exists)
- ✅ Selling-period insights
- ✅ Demo data provider (seeded database records)
- ✅ Live data provider interface (data.gov.in) — behind a provider abstraction
- ✅ Capability token for profile privacy (no login needed)
- ✅ Next.js rendering demonstrations (SSG and SSR pages)
- ✅ Optional AI narrative (adds one sentence only; app works without it)

### What is NOT Implemented (Out of Scope / Not in MVP)

- ❌ User accounts, login, or authentication system
- ❌ Payments, insurance, or financial transactions
- ❌ GPS-based distance calculation (coordinates are not seeded)
- ❌ Native mobile app

---

## 2. Tech Stack

### Frontend — `frontend/`

| Technology | Version | Why It's Used |
|---|---|---|
| **React 19** | `^19.3.1` | UI library — builds all the screens and forms |
| **Vite** | `^8.3.4` | Fast development server and build tool |
| **TypeScript** | `^5.9.3` | Adds types to JavaScript to catch bugs early |
| **React Router DOM** | `^7.18.4` | Client-side navigation between pages (no full page reloads) |
| **uPlot** | `^1.6.32` | Lightweight charting library for the price trend chart |
| **CSS Modules** | (built into Vite) | Scoped CSS styles per component |
| **oxlint** | `^1.88.0` | Fast JavaScript/TypeScript linter |

### Backend — `backend/`

| Technology | Version | Why It's Used |
|---|---|---|
| **Next.js 16** | `16.4.2` | Node.js framework — provides API route handlers and rendering |
| **React 19** | `^19.3.1` | Required by Next.js for Server Components |
| **TypeScript** | `^5.9.3` | Type safety for all backend logic |
| **Prisma** | `^7.10.1` | ORM — talks to PostgreSQL in TypeScript |
| **@prisma/adapter-pg** | `^7.10.1` | PostgreSQL adapter for Prisma |
| **Zod** | `^4.6.7` | Schema validation — validates all API inputs |

### Database

| Technology | Why It's Used |
|---|---|
| **PostgreSQL** | Relational database storing crops, markets, prices, rules, and profiles |

### Root — Monorepo Management

| File | Purpose |
|---|---|
| `package.json` | npm workspaces root — ties `frontend/` and `backend/` together |
| `AGENTS.md` | Rules for coding agents working on this project |
| `PRD.md` | Product Requirements Document |
| `TRACER.md` | Phase-by-phase development tracker |
| `ARCHITECTURE.md` | Full architecture explanation with diagrams |

---

## 3. Project Folder Structure

```
Crop_Suggestion_Platform/           ← Root (monorepo)
│
├── frontend/                       ← React + Vite app (the farmer's UI)
│   ├── src/
│   │   ├── App.tsx                 ← Route table (all pages)
│   │   ├── main.tsx                ← Entry point, renders <App />
│   │   ├── pages/                  ← One file per page
│   │   │   ├── DashboardPage.tsx   ← Home page with the farm profile form
│   │   │   ├── MandiPricesPage.tsx ← Price dashboard with filters and charts
│   │   │   ├── CropSuggestionsPage.tsx ← Shows ranked crop suggestions
│   │   │   ├── DataSourcesPage.tsx ← Explains data sources and status
│   │   │   └── NotFoundPage.tsx    ← 404 page
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   └── AppShell.tsx    ← Navigation bar + page wrapper
│   │   │   ├── ui/                 ← Reusable UI pieces (Button, Card, FormField…)
│   │   │   ├── farm-profile/
│   │   │   │   └── FarmProfileForm.tsx  ← The main input form
│   │   │   ├── analysis/
│   │   │   │   └── ProfileAnalysisView.tsx ← Shows crop suggestions + selling insights
│   │   │   ├── dashboard/
│   │   │   │   └── DataSourceStatus.tsx ← Shows which provider is active
│   │   │   └── mandi/              ← Components for the mandi price dashboard
│   │   │       ├── MandiFilterBar.tsx
│   │   │       ├── ObservationsTable.tsx
│   │   │       ├── PriceTrendChart.tsx
│   │   │       ├── MarketComparisonChart.tsx
│   │   │       ├── PriceSummaryCards.tsx
│   │   │       ├── RelevantMarkets.tsx
│   │   │       └── Pagination.tsx
│   │   ├── lib/                    ← Pure logic (no React)
│   │   │   ├── apiConfig.ts        ← Reads VITE_API_BASE_URL env variable
│   │   │   ├── apiClient.ts        ← Fetch wrapper for the API envelope
│   │   │   ├── farmProfileApi.ts   ← Functions to call farm profile endpoints
│   │   │   ├── farmProfileValidation.ts ← Browser-side form validation + schema
│   │   │   ├── mandiApi.ts         ← Functions to call mandi price endpoints
│   │   │   ├── priceAnalytics.ts   ← Pure calculations (summaries, comparisons, charts)
│   │   │   ├── analysisTokenStorage.ts  ← Reads/writes the access token from sessionStorage
│   │   │   ├── useMandiDashboard.ts     ← Custom hook managing the price dashboard state
│   │   │   └── useSavedAnalysis.ts      ← Custom hook loading crop suggestions from API
│   │   └── styles/
│   │       ├── global.css          ← App-wide base styles
│   │       └── tokens.css          ← CSS custom properties (colours, spacing)
│   └── package.json
│
├── backend/                        ← Next.js app (the API + rendering demo)
│   ├── src/
│   │   ├── app/                    ← Next.js App Router directory
│   │   │   ├── layout.tsx          ← Root HTML layout for Next.js pages
│   │   │   ├── page.tsx            ← Next.js home page (framework demo only)
│   │   │   ├── api/                ← All API route handlers
│   │   │   │   ├── health/route.ts           ← GET /api/health
│   │   │   │   ├── crops/route.ts            ← GET /api/crops
│   │   │   │   ├── markets/route.ts          ← GET /api/markets
│   │   │   │   ├── mandi-prices/route.ts     ← GET /api/mandi-prices
│   │   │   │   ├── mandi-prices/history/route.ts  ← GET /api/mandi-prices/history
│   │   │   │   ├── farm-profile/analyze/route.ts  ← POST /api/farm-profile/analyze
│   │   │   │   ├── farm-profile/analysis/route.ts ← GET /api/farm-profile/analysis
│   │   │   │   ├── data-sources/route.ts     ← GET /api/data-sources
│   │   │   │   └── [...path]/route.ts        ← Catch-all: 404 for unknown API routes
│   │   │   └── rendering/
│   │   │       ├── ssg/page.tsx    ← SSG (Static Site Generation) demo page
│   │   │       └── ssr/page.tsx    ← SSR (Server-Side Rendering) demo page
│   │   ├── components/
│   │   │   └── ClientCounter.tsx   ← "use client" component demo in Next.js
│   │   ├── lib/
│   │   │   ├── api/                ← API utilities (CORS, validation, response, errors, env)
│   │   │   ├── db/                 ← Database layer
│   │   │   │   ├── client.ts       ← Singleton Prisma client
│   │   │   │   ├── adapter.ts      ← PostgreSQL adapter for Prisma
│   │   │   │   └── repositories.ts ← All database query functions
│   │   │   ├── providers/          ← Data provider abstraction
│   │   │   │   ├── types.ts        ← MandiPriceProvider interface
│   │   │   │   ├── registry.ts     ← Picks demo or live provider from env
│   │   │   │   ├── demoProvider.ts ← Reads seeded demo records from database
│   │   │   │   └── dataGovInProvider.ts ← Fetches from data.gov.in (live)
│   │   │   └── services/           ← Business logic (pure, testable)
│   │   │       ├── farmProfileService.ts       ← Zod schema + profile matching logic
│   │   │       ├── cropSuitabilityService.ts   ← Crop ranking engine
│   │   │       ├── trendAnalysisService.ts     ← Calculates price direction
│   │   │       ├── forecastService.ts          ← Price forecast (only with enough data)
│   │   │       ├── sellingInsightService.ts    ← Builds selling-period text
│   │   │       ├── profileAnalysisService.ts   ← Orchestrates all analysis
│   │   │       ├── analysisToken.ts            ← Creates/hashes privacy tokens
│   │   │       ├── aiNarrativeProvider.ts      ← Optional AI sentence provider
│   │   │       ├── mandiService.ts             ← Coordinates mandi data requests
│   │   │       ├── cropService.ts              ← Coordinates crop data requests
│   │   │       ├── landArea.ts                 ← Acre/hectare conversion
│   │   │       └── priceStatistics.ts          ← Least-squares math
│   │   └── proxy.ts                ← (helper for local dev server proxy)
│   ├── prisma/
│   │   ├── schema.prisma           ← Database schema (models + enums)
│   │   ├── seed.ts                 ← Deterministic demo data seeding script
│   │   ├── verify-seed.ts          ← Script to check the seed was applied
│   │   ├── prune-profiles.ts       ← Script to delete old farm profiles
│   │   └── migrations/             ← SQL migration files (auto-generated by Prisma)
│   ├── generated/
│   │   └── prisma/                 ← Auto-generated Prisma client (do not edit)
│   ├── .env.example                ← Template for environment variables
│   ├── .env.local                  ← Actual env file (git-ignored)
│   └── package.json
│
├── AGENTS.md                       ← Coding agent rules
├── ARCHITECTURE.md                 ← Architecture documentation
├── PRD.md                          ← Product Requirements Document
├── TRACER.md                       ← Phase tracker
├── README.md                       ← Setup instructions
└── package.json                    ← npm workspaces root
```

---

## 4. Project Architecture

### The Big Picture

```
Browser (Farmer's device)
        │
        │  HTTP requests (JSON)
        │  VITE_API_BASE_URL = http://localhost:3000
        ▼
┌────────────────────────────────────────────────────────┐
│          React + Vite  (frontend/, port 5173)          │
│   • Renders all UI                                     │
│   • Sends HTTP requests to Next.js                     │
│   • Has NO database connection, NO Prisma              │
└────────────────────────────────────────────────────────┘
        │
        │  HTTP/JSON  POST /api/farm-profile/analyze
        │             GET  /api/mandi-prices
        │             GET  /api/crops   etc.
        ▼
┌────────────────────────────────────────────────────────┐
│        Next.js App Router  (backend/, port 3000)       │
│                                                        │
│  Route Handlers → Services → Repositories → Prisma    │
│       (parse input)   (business logic) (DB queries)   │
│                                                        │
│  Providers: Demo Provider  or  data.gov.in Provider   │
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────┐       ┌───────────────────────┐
│   PostgreSQL Database  │       │   data.gov.in API     │
│   (krishi_mandi)       │       │   (optional / live)   │
└────────────────────────┘       └───────────────────────┘
```

### The Golden Rule

> **The browser never touches the database, and the database never talks to the browser.**

The frontend only knows the API URL. The database URL, provider keys, and AI keys live only in the backend's `.env.local` file.

### Layer Responsibilities

| Layer | Where | Does What |
|---|---|---|
| **Pages** | `frontend/src/pages/` | React components that render full pages |
| **Components** | `frontend/src/components/` | Reusable UI pieces |
| **API Client** | `frontend/src/lib/apiClient.ts` | Wraps `fetch()`, handles the response envelope |
| **Route Handlers** | `backend/src/app/api/*/route.ts` | Parse input, call services, return JSON |
| **Services** | `backend/src/lib/services/` | Business logic (crop ranking, forecasting, etc.) |
| **Repositories** | `backend/src/lib/db/repositories.ts` | All database queries via Prisma |
| **Providers** | `backend/src/lib/providers/` | Data abstraction (demo vs. live) |
| **Prisma Client** | `backend/src/lib/db/client.ts` | Single shared database connection |

---

## 5. Complete Application Flow

### Flow 1: Farmer Submits a Profile

This is the most important flow — it touches every layer of the application.

```
Step 1: Farmer fills the form in the browser
   └─ FarmProfileForm.tsx
      • State fields: state, district, soil type, season, land area, unit, irrigation, crop

Step 2: Browser-side validation runs
   └─ farmProfileValidation.ts → validateFarmProfile()
      • Checks required fields, PIN code format, land area range
      • If errors found → shows inline error messages, stops here

Step 3: React calls the API
   └─ farmProfileApi.ts → postFarmProfile()
   └─ apiClient.ts → postJson('/api/farm-profile/analyze', body)
      • Sends HTTP POST with JSON body

Step 4: Next.js Route Handler receives the request
   └─ backend/src/app/api/farm-profile/analyze/route.ts → POST()
      • Calls await connection() — marks the route as dynamic (never pre-rendered)

Step 5: Zod validation on the server
   └─ farmProfileService.ts → farmProfileSchema
      • Server never trusts the browser's validation
      • Validates again: types, lengths, enums, land area limit
      • If invalid → returns HTTP 400 with field-level error details

Step 6: Provider fetches matching data
   └─ registry.ts → getMandiProvider()
      • Reads MANDI_DATA_PROVIDER_MODE env variable
      • Returns demo provider (default) or data.gov.in provider
   └─ farmProfileService.ts → summariseMatchingData()
      • Asks the provider: how many price records and markets exist for this state/district?
      • If provider fails → logs as UNAVAILABLE, continues (never swaps in demo data)

Step 7: Create access token
   └─ analysisToken.ts → createAnalysisToken()
      • Generates 32 random bytes → 43-character base64url string
   └─ hashAnalysisToken()
      • SHA-256 hash of the token → stored in DB
      • Raw token → returned to browser once, never stored

Step 8: Save profile to database
   └─ repositories.ts → createFarmProfile()
      • Inserts one row into the FarmProfile table
      • Stores token hash, NOT the raw token

Step 9: Run the full analysis
   └─ profileAnalysisService.ts → computeProfileAnalysis()
      ├─ cropSuitabilityService.ts → rankCropsForProfile()
      │   • Reads active CropSuitabilityRule rows from database
      │   • Scores each crop against farmer's soil, season, state, land, irrigation
      │   • Returns ranked list with reasons
      ├─ trendAnalysisService.ts → analyseTrend()
      │   • Fetches price history for the top-ranked crop
      │   • Fits a straight line, decides: rising / falling / stable / insufficient_data
      ├─ forecastService.ts → buildForecast()
      │   • Checks threshold: ≥7 observations, ≥5 dates, ≥7 days
      │   • If threshold met → projects line 7 days forward with error band
      │   • If not → returns insufficient_data, NO made-up number
      └─ sellingInsightService.ts → buildSellingInsights()
          • Combines trend + forecast into plain-language sentences

Step 10: Response sent to browser
   └─ HTTP 201 with:
      {
        profileId,
        analysisToken,       ← raw token, shown once
        profile: { ... },
        matchingData: { ... },
        analysis: {
          cropSuggestions,   ← ranked crops with reasons
          sellingInsights    ← trend, forecast, caveats
        },
        notice: "..."
      }

Step 11: Browser stores the token + shows results
   └─ analysisTokenStorage.ts → writeAnalysisToken()
      • Saves token to sessionStorage (tab-scoped, disappears when tab closes)
   └─ FarmProfileForm.tsx → shows ProfileAnalysisView with the results
```

### Flow 2: Reading Crop Suggestions on a Different Page

```
Step 1: User navigates to /crop-suggestions
   └─ CropSuggestionsPage.tsx mounts

Step 2: Custom hook reads the token
   └─ useSavedAnalysis.ts → readAnalysisToken()
      • Reads from sessionStorage
      • If no token → shows "No farm profile saved yet"

Step 3: API call with the token in the header
   └─ GET /api/farm-profile/analysis
      Header: X-Analysis-Token: <raw-token>

Step 4: Backend verifies the token
   └─ farm-profile/analysis/route.ts
      • Hashes the token with SHA-256
      • Looks up FarmProfile by analysisTokenHash
      • If not found → 404
      • If found → runs analysis again and returns results
```

### Flow 3: Mandi Price Dashboard

```
Step 1: User visits /mandi-prices
   └─ MandiPricesPage.tsx uses useMandiDashboard() hook

Step 2: Hook loads initial data in parallel
   ├─ GET /api/crops           ← crop list for filter dropdown
   ├─ GET /api/markets         ← market list for filter dropdown
   ├─ GET /api/mandi-prices    ← price observations (paginated)
   └─ GET /api/data-sources    ← which provider is active

Step 3: User changes filters
   └─ MandiFilterBar → applyFilters() → new API call

Step 4: Price trend loads
   └─ GET /api/mandi-prices/history?crop=wheat&market=nashik
      • Returns historical series for the selected crop + market

Step 5: Frontend calculates summaries and chart data
   └─ priceAnalytics.ts
      ├─ summariseObservations() → min/max/average prices
      ├─ compareMarkets()        → one bar per market
      └─ toChartPoints()         → x/y pairs for uPlot
```

---

## 6. Important Features

### Feature 1: Farm Profile Form (`FarmProfileForm.tsx`)

**What it does:** Collects farm details, validates them, posts to the API, and shows the analysis result.

**How it's built:**
- Uses React `useState` for form values, errors, and submission status
- `validateFarmProfile()` in `farmProfileValidation.ts` runs in the browser for instant feedback
- `postFarmProfile()` calls `postJson('/api/farm-profile/analyze', body)` via `apiClient.ts`
- On success, writes the `analysisToken` to `sessionStorage` via `analysisTokenStorage.ts`
- Shows `ProfileAnalysisView` with the full analysis returned from the API
- On error, maps field-level errors from the API response back to the correct form fields

**Key design decision:** Values are never cleared on a failed request. If the API is down, the farmer doesn't have to retype everything.

### Feature 2: Crop Suitability Ranking (`cropSuitabilityService.ts`)

**What it does:** Scores every crop in the database against the farmer's profile and returns a ranked list.

**How it works (the scoring algorithm):**
1. Convert land area to acres (the rules are stored in acres)
2. For each crop's rule, check 5 factors: soil type, season, state, land area, irrigation
3. Each factor can result in:
   - **matched** → boosts the score
   - **not_restricted** → rule doesn't care about this factor
   - **unknown** → farmer didn't give this info (lowers confidence, doesn't count as match)
   - **contradicted** → crop is removed from the list entirely
4. Score = matched / (matched + unknown) × 100
5. Crops are sorted: highest score first, then by confidence, then alphabetically

**Key file:** `backend/src/lib/services/cropSuitabilityService.ts` → `rankCropsForProfile()`

### Feature 3: Price Forecast (`forecastService.ts`)

**What it does:** Estimates a future price only when enough historical data exists.

**The threshold (must pass ALL of these):**
- At least 7 observations
- At least 5 different dates
- At least 7 calendar days of history
- All from the same crop, same market, same price unit

**The math:**
- Fit a straight line through the daily modal prices (least squares)
- Read the line 7 days beyond the last observation
- Add/subtract 1.2816 × (standard error of fit) to get the range band
- This is NOT a calibrated prediction interval — the method string says so

**If the threshold is not met:** Returns `insufficient_data` with the exact reason. Never returns a made-up number.

**Key file:** `backend/src/lib/services/forecastService.ts` → `buildForecast()`

### Feature 4: Provider Abstraction (`providers/`)

**What it does:** Lets the backend switch between demo data and live data.gov.in data without changing any other code.

**How it works:**
- `MandiPriceProvider` interface (`types.ts`) defines what a provider must do
- `getMandiProvider()` in `registry.ts` reads `MANDI_DATA_PROVIDER_MODE` from environment
  - `demo` → `createDatabaseDemoProvider()` → reads seeded records from PostgreSQL
  - `live` → `createDataGovInProvider()` → fetches from data.gov.in API
  - anything else → `createUnusableProvider()` → throws `ProviderNotConfiguredError`
- Every observation carries `dataStatus` and `source` so it's always traceable
- A live provider failure throws an error — it **never** silently falls back to demo data

### Feature 5: Capability Token Privacy System (`analysisToken.ts`)

**Problem it solves:** The old system had `GET /api/farm-profile/latest` which returned the most recent profile to anyone who asked — a privacy problem on shared servers.

**How the new system works:**
1. When a profile is saved: generate a 32-byte random token (base64url = 43 chars)
2. Store only `SHA-256(token)` in the database — the raw token is never stored
3. Return the raw token to the browser once
4. Browser saves it in `sessionStorage` (tab-scoped, deleted when tab closes)
5. To read the profile back: browser sends the token in `X-Analysis-Token` header
6. Server hashes the header value → looks up by hash → returns the profile

**Why SHA-256:** Even if someone copies the database, they cannot reverse a hash to get a working token.

### Feature 6: Mandi Price Dashboard (`MandiPricesPage.tsx` + `useMandiDashboard.ts`)

**What it does:** A filterable, paginated dashboard showing mandi prices, comparisons, and trends.

**Components used:**
- `MandiFilterBar` — crop, state, district, market, date range filters
- `PriceSummaryCards` — min/max/average of visible records
- `MarketComparisonChart` — bar chart: one bar per market, latest price
- `PriceTrendChart` — line chart of historical prices (powered by uPlot)
- `ObservationsTable` — raw price records, newest first, with pagination
- `RelevantMarkets` — markets in the selected location with latest prices

**Key hook:** `useMandiDashboard.ts` manages all state: filters, loading flags, errors, pagination, and derived data like `comparison`, `chartPoints`, and `summary`.

### Feature 7: Next.js Rendering Demonstrations

These pages exist for a course requirement. They are NOT part of the farmer journey.

| Page | Route | Type | What it shows |
|---|---|---|---|
| `page.tsx` | `/` | Server Component | Framework index page |
| `ssg/page.tsx` | `/rendering/ssg` | Static (SSG) | Pre-rendered at build time — `ensureStatic = 'navigation'` |
| `ssr/page.tsx` | `/rendering/ssr` | Dynamic (SSR) | Re-rendered on every request — timestamp changes on each reload |
| `ClientCounter.tsx` | Embedded in `/` | Client Component | Shows `"use client"` — has state/interaction in the browser |

---

## 7. Database and Prisma

### How Prisma Works (Simple Explanation)

Prisma is a tool that lets you write TypeScript code to query a database. Instead of writing raw SQL, you write:

```typescript
// Without Prisma (raw SQL):
// SELECT * FROM crops WHERE slug = 'wheat';

// With Prisma:
const wheat = await prisma.crop.findUnique({ where: { slug: 'wheat' } });
```

Prisma reads `schema.prisma`, generates a TypeScript client, and you get autocomplete and type checking for all your queries.

### Schema Location

`backend/prisma/schema.prisma`

### Database Models

#### `Crop`
Stores the reference list of crops the platform knows about.

| Field | Type | Purpose |
|---|---|---|
| `id` | String (cuid) | Unique ID |
| `name` | String | Display name, e.g., "Wheat" |
| `slug` | String (unique) | Stable key, e.g., "wheat" |
| `aliases` | String[] | Alternative names, e.g., ["Gehun"] |
| `category` | Enum | CEREAL, PULSE, OILSEED, etc. |
| `dataStatus` | Enum | LIVE / RECENT / DEMO / UNAVAILABLE |

#### `Market`
Stores mandi (market) locations.

| Field | Type | Purpose |
|---|---|---|
| `id` | String (cuid) | Unique ID |
| `name` | String | Market name |
| `slug` | String (unique) | Stable lookup key |
| `state` | String | State name |
| `district` | String | District name |
| `latitude / longitude` | Decimal? | Optional — only set when verified. Never seeded. |
| `dataStatus` | Enum | Always DEMO in current seed |

#### `MandiPriceObservation`
One price record for one crop at one market on one day.

| Field | Type | Purpose |
|---|---|---|
| `id` | String (cuid) | Unique ID |
| `cropId` | FK → Crop | Which crop |
| `marketId` | FK → Market | Which market |
| `observedAt` | Date | The day the price was recorded |
| `minPrice` | Decimal(12,2) | Lowest price that day |
| `maxPrice` | Decimal(12,2) | Highest price that day |
| `modalPrice` | Decimal(12,2) | Most common price (used for analysis) |
| `unit` | Enum | RUPEES_PER_QUINTAL / RUPEES_PER_KG / RUPEES_PER_TONNE |
| `source` | String | "demo-seed" or "data-gov-in" |
| `dataStatus` | Enum | Tracks freshness |

**Important constraint:** `@@unique([cropId, marketId, observedAt])` — the same crop-market-date combination cannot be stored twice.

#### `CropSuitabilityRule`
Rules used to rank crops for a farmer profile.

| Field | Type | Purpose |
|---|---|---|
| `cropId` | FK → Crop | Which crop this rule is for |
| `ruleVersion` | String | Version tag so analysis can cite which rules were used |
| `soilTypes` | SoilType[] | Soil types this crop suits (empty = no restriction) |
| `seasons` | Season[] | Seasons this crop suits |
| `irrigationTypes` | IrrigationType[] | Compatible irrigation methods |
| `applicableStates` | String[] | States this rule applies to (empty = nationwide) |
| `minLandAreaAcre` | Decimal? | Minimum farm size in acres |
| `maxLandAreaAcre` | Decimal? | Maximum farm size in acres |
| `explanation` | String | Plain-language farming note shown to the farmer |
| `isActive` | Boolean | Only active rules are used for ranking |

#### `FarmProfile`
One saved farmer profile per form submission.

| Field | Type | Purpose |
|---|---|---|
| `id` | String (cuid) | Unique ID |
| `state / district` | String | Location as typed by farmer |
| `soilType` | Enum | Soil type selected |
| `season` | Enum | Season selected |
| `landArea / landAreaUnit` | Decimal + Enum | Size with unit |
| `villageOrPin` | String? | Optional, never used for distance |
| `irrigationType` | Enum? | Optional |
| `currentCrop` | String? | Optional, free text |
| `dataSourceId` | String | Which provider answered |
| `matchingObservations` | Int | How many price records matched |
| `matchingMarkets` | Int | How many markets matched |
| `analysisTokenHash` | String? (unique) | SHA-256 hash of the access token |

**Privacy rule:** No name, phone, email, or precise GPS coordinate is ever stored.

### Prisma Enums

```prisma
enum DataStatus   { LIVE, RECENT, DEMO, UNAVAILABLE }
enum PriceUnit    { RUPEES_PER_QUINTAL, RUPEES_PER_KILOGRAM, RUPEES_PER_TONNE }
enum Season       { KHARIF, RABI, ZAID, WHOLE_YEAR, OTHER }
enum SoilType     { ALLUVIAL, BLACK, RED, LATERITE, SANDY, OTHER }
enum IrrigationType { RAINFED, DRIP, SPRINKLER, FLOOD, CANAL, WELL, OTHER }
enum CropCategory { CEREAL, PULSE, OILSEED, VEGETABLE, FRUIT, CASH, SPICE, OTHER }
enum LandAreaUnit { ACRE, HECTARE }
```

### Model Relationships

```
Crop ──────────────────────────── MandiPriceObservation ─────────────────── Market
 |                                (cropId FK, marketId FK)
 └──── CropSuitabilityRule
        (cropId FK)

FarmProfile  (stands alone — no FK to Crop or Market)
```

### Useful Prisma Commands

```bash
cd backend

# Apply migrations to database (development)
npm run db:migrate

# Apply migrations to database (production/CI)
npm run db:deploy

# Seed the database with demo data
npm run db:seed

# Verify the seed was applied correctly
npm run db:verify

# Open Prisma Studio (visual database browser)
npm run db:studio

# Regenerate the Prisma client after schema changes
npm run db:generate

# Delete farm profiles older than 90 days
npm run db:prune-profiles -- --confirm
```

### Singleton Prisma Client Pattern

**File:** `backend/src/lib/db/client.ts`

```typescript
// Next.js reloads modules on every file save in development.
// Without this, each reload would open a new DB connection pool — eventually
// PostgreSQL would run out of connections.
const globalForPrisma = globalThis as unknown as { krishiPrisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.krishiPrisma ?? new PrismaClient({ adapter: createPrismaAdapter() });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.krishiPrisma = prisma;
}
```

---

## 8. Important Code Explained

### 8.1 Standard API Response Envelope (`response.ts`)

Every API route returns JSON in one of two shapes:

```json
// Success:
{ "success": true, "data": { ... } }

// Error:
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
```

This is handled by `backend/src/lib/api/response.ts`:

```typescript
export function jsonOk<T>(data: T, status = 200): Response {
  return Response.json({ success: true, data }, { status });
}

export function jsonError(status, code, message, details?): Response {
  return Response.json({ success: false, error: { code, message, details } }, { status });
}
```

The frontend's `apiClient.ts` reads this envelope and either returns `data` or throws an `ApiRequestError`.

### 8.2 Zod Validation on the Server (`farmProfileService.ts`)

Zod is used to define a schema and validate untrusted input:

```typescript
export const farmProfileSchema = z.object({
  state: z.string().trim().min(1, 'Enter the state where your farm is.'),
  district: z.string().trim().min(1, 'Enter the district.'),
  soilType: z.enum(SOIL_TYPE_VALUES),
  season: z.enum(SEASON_VALUES),
  landArea: landAreaSchema,          // custom: accepts string or number, parses, checks positive
  landAreaUnit: z.enum(LAND_AREA_UNIT_VALUES),
  villageOrPin: optionalText(villageOrPinSchema), // transforms '' to undefined
  irrigationType: z.enum(IRRIGATION_TYPE_VALUES).optional(),
  currentCrop: optionalText(z.string().trim().max(120)),
});
```

If validation fails, Zod returns a list of issues. The route converts them to `ApiErrorDetail[]` with the field name, so the frontend can show each error next to the right input.

### 8.3 CORS Configuration (`cors.ts`)

CORS (Cross-Origin Resource Sharing) controls which origins can call the API. The browser blocks cross-origin requests unless the server allows them.

```typescript
// backend/src/lib/api/cors.ts
export function corsHeaders(origin: string): Headers {
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', origin);  // exact origin, not '*'
  headers.set('Access-Control-Allow-Credentials', 'true');
  // ...
}
```

The list of allowed origins comes from `CORS_ALLOWED_ORIGINS` in `.env.local`. In development it defaults to `http://localhost:5173` (the Vite dev server). A wildcard `*` is intentionally rejected.

### 8.4 The Provider Registry (`registry.ts`)

```typescript
export function getMandiProvider(env = process.env): MandiPriceProvider {
  const mode = (env['MANDI_DATA_PROVIDER_MODE'] ?? 'demo').trim().toLowerCase();

  if (mode === 'demo') return createDatabaseDemoProvider();
  if (mode === 'live') return createDataGovInProvider({ config: readDataGovInConfig(env) });

  // Unknown mode → loud failure, NOT silent demo fallback
  return createUnusableProvider(PROVIDER_MODE_ENV_VAR + ' is set to an unsupported value.');
}
```

**Why not silently fall back to demo?** Because that would show seeded prices as if they were real. An unknown mode means misconfiguration — the app should fail loudly.

### 8.5 Crop Ranking Engine (`cropSuitabilityService.ts`)

The key function is `rankCropsForProfile()`. Here is how one crop is evaluated:

```typescript
function evaluateRule(rule, profile, acres): FactorOutcome[] {
  return [
    checkSoil(rule, profile),      // 'matched' | 'not_restricted' | 'unknown' | 'contradicted'
    checkSeason(rule, profile),
    checkState(rule, profile),
    checkLandArea(rule, acres),
    checkIrrigation(rule, profile),
  ];
}

// In rankCropsForProfile():
const outcomes = evaluateRule(rule, profile, acres);
const contradictions = outcomes.filter(o => o.status === 'contradicted');

if (contradictions.length > 0) {
  // Crop is excluded
  notRecommended.push({ crop, reason, failedCriteria });
} else {
  const matched = outcomes.filter(o => o.status === 'matched').length;
  const unknown = outcomes.filter(o => o.status === 'unknown').length;
  const score = checkable === 0 ? 0 : Math.round((matched / (matched + unknown)) * 100);
  suggestions.push({ rank: 0, crop, score, confidence, ... });
}

// Sort: highest score, then highest confidence, then alphabetical
suggestions.sort((a, b) => {
  if (a.score !== b.score) return b.score - a.score;
  if (confidence differs) return by confidence;
  return a.crop.name.localeCompare(b.crop.name);
});
```

### 8.6 Analysis Token (Privacy) (`analysisToken.ts`)

```typescript
import { createHash, randomBytes } from 'node:crypto';

export function createAnalysisToken(): string {
  return randomBytes(32).toString('base64url'); // 43 characters
}

export function hashAnalysisToken(token: string): string {
  return createHash('sha256').update(token).digest('hex'); // 64 hex chars
}

export function isAnalysisToken(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}
```

The raw token is returned to the browser once. Only its SHA-256 hash is stored. Even if the database is leaked, hashes cannot be reversed to tokens.

### 8.7 Forecast Service (`forecastService.ts`)

```typescript
// 1. Filter: only the requested crop + market + unit
const usable = selectUsableObservations(observations, scope);

// 2. Build daily series: average multiple observations on the same date
const series = buildDailySeries(usable, scope);

// 3. Check threshold
if (usable.length < 7 || series.length < 5 || coverageDays < 7) {
  return { status: 'insufficient_data', reason: '...' };
}

// 4. Fit a straight line
const fit = leastSquares(points);  // returns { slope, intercept, rSquared, residualStandardError }

// 5. Read the line 7 days beyond the last observation
const horizonX = lastX + 7;
const pointEstimate = fit.intercept + fit.slope * horizonX;

// 6. Add error band (NOT a calibrated prediction interval)
const band = 1.2816 * fit.residualStandardError;
const lowerBound = Math.max(0, pointEstimate - band);
const upperBound = pointEstimate + band;
```

### 8.8 Frontend API Client (`apiClient.ts`)

```typescript
export async function postJson<T>(path: string, body: unknown): Promise<T> {
  return requestJson<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
}

async function requestJson<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(apiUrl(path), init);  // apiUrl = VITE_API_BASE_URL + path
  } catch {
    throw new ApiRequestError(0, 'NETWORK_ERROR', 'Could not reach the server...');
  }

  const envelope = JSON.parse(await response.text());

  if (!envelope.success) {
    throw new ApiRequestError(response.status, envelope.error.code, envelope.error.message, envelope.error.details);
  }

  return envelope.data;
}
```

---

## 9. Interview Preparation

### Full-Stack Architecture Questions

**Q: How is the frontend connected to the backend in this project?**

A: The React frontend communicates with the Next.js backend via HTTP/JSON requests. The frontend reads the backend's URL from an environment variable called `VITE_API_BASE_URL`. The `apiClient.ts` module wraps the browser's `fetch()` API and handles a standard response envelope (`{ success, data }` or `{ success, error }`). The frontend has no database connection and no Prisma dependency — it only knows about the API URL.

---

**Q: Why is Next.js used as a backend instead of building a full Next.js app with pages?**

A: Next.js is used purely as an API server here. Its App Router Route Handlers serve as the HTTP API layer. The choice keeps the React UI separate (a standalone Vite app), which demonstrates a real-world architecture where the frontend and backend can be deployed independently. The Next.js pages (`/rendering/ssg`, `/rendering/ssr`) exist only to demonstrate course requirements like SSG and SSR — they are not the product UI.

---

**Q: What is a monorepo? How is it used here?**

A: A monorepo is a single code repository containing multiple applications. Here, the root `package.json` uses npm workspaces to link `frontend/` and `backend/` together. This lets both apps share a single `node_modules` directory at the root and be managed with commands like `npm run dev:frontend` from the root.

---

### React Questions

**Q: What are custom hooks? Can you give an example from this project?**

A: Custom hooks are functions that start with `use` and can use React hooks internally. They extract complex stateful logic from components. In this project, `useMandiDashboard.ts` is a custom hook that manages all the state for the mandi price dashboard: filters, loading states, error states, pagination, and derived data like `comparison` and `chartPoints`. The page component (`MandiPricesPage.tsx`) just calls `const dashboard = useMandiDashboard()` and uses the returned values.

---

**Q: How is form validation handled in this project?**

A: Validation is done twice — once in the browser for a fast user experience, and once on the server for security.

- **Browser:** `farmProfileValidation.ts` → `validateFarmProfile()` checks required fields, formats, and ranges before the form is submitted.
- **Server:** The same constraints are defined using Zod in `farmProfileService.ts` → `farmProfileSchema`. When the POST request arrives, Zod parses and validates the body. If invalid, a 400 response is returned with field-level error details that the frontend maps back to the correct input.

---

**Q: How does state management work in this project?**

A: This project does not use Redux or any external state management library. State is managed with React's built-in `useState` and `useReducer`. Complex state logic is extracted into custom hooks. The form state lives in `FarmProfileForm.tsx` via `useState`. Dashboard state lives in `useMandiDashboard.ts`. Cross-page state (the analysis token) is kept in `sessionStorage` rather than React state because it must survive navigation between pages within the same tab.

---

### Next.js Questions

**Q: What are Server Components and Client Components in Next.js App Router?**

A: In the Next.js App Router, components are **Server Components** by default — they run on the server, have no JavaScript shipped to the browser, and can directly access the database or file system. A component becomes a **Client Component** only when it has `"use client"` at the top of the file, which signals that it needs browser APIs, state (`useState`), or event handlers.

In this project, the Next.js pages (`page.tsx`, `ssg/page.tsx`, `ssr/page.tsx`) are Server Components. `ClientCounter.tsx` is a Client Component — it has a click counter that uses `useState`.

---

**Q: What is the difference between SSG and SSR? How are they demonstrated here?**

A: 
- **SSG (Static Site Generation):** The page is rendered once during `next build` and saved as an HTML file. Every user gets the same pre-built HTML. Used for content that doesn't change. In this project: `/rendering/ssg` with `export const ensureStatic = 'navigation'`.
- **SSR (Server-Side Rendering):** The page is rendered on the server for every request. The timestamp changes on each reload. In this project: `/rendering/ssr`, which calls `await connection()` to mark it as dynamic.

---

**Q: Why do the API routes call `await connection()`?**

A: `connection()` from `next/server` tells Next.js that this route depends on the incoming request and should never be pre-rendered or statically cached. Without it, Next.js might try to pre-render the route at build time, which would fail because there's no request or database connection during the build.

---

### Prisma and Database Questions

**Q: What is Prisma and why was it chosen?**

A: Prisma is an ORM (Object-Relational Mapper) for TypeScript. Instead of writing raw SQL, you write TypeScript code with full autocomplete. Prisma generates a type-safe client from `schema.prisma`. It was chosen because it integrates naturally with TypeScript, handles migrations, and makes database queries readable and safe.

---

**Q: What are Prisma migrations?**

A: Migrations are version-controlled SQL scripts that Prisma generates when you change `schema.prisma`. Running `npm run db:migrate` applies these changes to the database. `npm run db:deploy` applies them in production without asking questions. This ensures the database schema is always in sync with the code and changes can be tracked in git.

---

**Q: Why is the Prisma client created as a singleton?**

A: Next.js reloads modules on every file change in development. Without a singleton pattern, each reload would create a new Prisma client with a new connection pool. Eventually, PostgreSQL would refuse new connections. The pattern stores the client on `globalThis` during development so it survives module reloads.

---

### Security and Privacy Questions

**Q: How does the project ensure no farmer's data is visible to another farmer?**

A: Through a capability token system. When a profile is saved, a 32-byte random token is generated. Only its SHA-256 hash is stored in the database. The raw token is returned to the browser once and stored in `sessionStorage` (tab-scoped). To read a profile back, the browser sends the token in the `X-Analysis-Token` header. The server hashes it and looks up the profile by hash. If someone else doesn't have the token, they cannot read the profile.

---

**Q: Why is `sessionStorage` used instead of `localStorage`?**

A: `sessionStorage` is scoped to one browser tab and is deleted when the tab closes. This is intentional — the token (and therefore profile access) disappears when the farmer closes their browser tab. `localStorage` would persist across tabs and browser restarts, which is a security risk on shared computers.

---

**Q: How is CORS handled in this project?**

A: CORS is configured using an explicit allowlist in the `CORS_ALLOWED_ORIGINS` environment variable (e.g., `http://localhost:5173`). The `cors.ts` module reads the `Origin` header of each request and either echoes it back (if allowed) or rejects with a 403. Wildcards (`*`) are intentionally rejected because the API uses `Access-Control-Allow-Credentials: true`, which is incompatible with wildcards.

---

**Q: How are environment variables secured?**

A: 
- **Backend secrets** (database URL, API keys) are stored in `backend/.env.local` which is git-ignored. They are accessed via `process.env` on the server only.
- **Frontend environment variables** must start with `VITE_` to be included in the browser bundle. Only `VITE_API_BASE_URL` is used in the frontend — it only contains the API's URL, never a secret.
- The backend never returns secrets in API responses. Stack traces are caught and replaced with safe generic messages.

---

### Business Logic Questions

**Q: How are crop suggestions generated? Can you explain the algorithm?**

A: The crop suitability engine reads `CropSuitabilityRule` rows from the database. For each rule, it checks five factors against the farmer's profile: soil type, season, state, land area (converted to acres), and irrigation. Each factor can be matched, unresticted, unknown (optional info not given), or contradicted. A contradiction removes the crop from the list entirely. The score is `matched / (matched + unknown) × 100`. Crops are sorted by score, then confidence (how much was checkable), then alphabetically. The same profile always produces the same order.

---

**Q: When is a price forecast shown? When is it not shown?**

A: A forecast is only shown when these four conditions are all met:
1. At least 7 observations
2. At least 5 different dates
3. At least 7 calendar days of history
4. All from the same crop, same market, and same price unit

If any condition fails, the response says `insufficient_data` with the exact reason. No made-up number is ever returned. The seeded demo data covers 7 days exactly, so it clears the threshold and produces a low-quality forecast as a demonstration.

---

## 10. How to Explain This Project in an Interview

Here is a natural 1–2 minute explanation you can practice:

---

> "I built a full-stack web application for Indian farmers called the **Krishi Mandi Price Prediction and Crop Suggestion Platform**. The goal is to help farmers make smarter decisions about what to grow and when to sell.
>
> The architecture is a **monorepo with two separate apps**. The frontend is built with **React 19 and Vite** — it's the only thing the farmer sees. The backend is built with **Next.js App Router**, which provides the HTTP API, runs the business logic, and talks to a **PostgreSQL database using Prisma**.
>
> The frontend never touches the database — it only knows the API URL. This keeps secrets on the server and makes the two apps independently deployable.
>
> The key features are: a **farm profile form** that validates input both in the browser and on the server using **Zod**, a **crop suitability engine** that scores and ranks crops based on the farmer's soil type, season, land area, and irrigation, and a **price dashboard** that shows historical trends and forecasts — but only when enough data exists. If there's not enough data, it says so instead of making up a number.
>
> I also implemented a **capability token system** for privacy: when a profile is saved, a random token is generated, and only its SHA-256 hash is stored in the database. The raw token goes to the browser's sessionStorage. This means no farmer can accidentally see another's profile, and there's no login system needed.
>
> The data layer uses a **provider abstraction**: a demo provider reads seeded database records, and a live provider can fetch from the official data.gov.in mandi API — switchable with one environment variable. The app is fully usable in demo mode, with every record clearly labeled as demo data.
>
> I also included **Next.js rendering demonstrations**: a statically generated page and a server-side rendered page, to show how SSG and SSR work in the App Router."

---

## 11. Key Concepts to Revise

### React

| Concept | Where used in this project |
|---|---|
| Functional components | Every React component in `frontend/src/` |
| `useState` | Form state in `FarmProfileForm.tsx`, dashboard filters |
| `useRef` | `formRef` for focusing invalid fields |
| Custom hooks | `useMandiDashboard.ts`, `useSavedAnalysis.ts` |
| React Router (`<Routes>`, `<Route>`, `<Link>`) | `App.tsx` |
| Event handling (onSubmit, onChange) | `FarmProfileForm.tsx` |
| Conditional rendering | Error/loading/success states in all pages |
| Props and prop types | All components receive typed props |
| `sessionStorage` (browser API) | `analysisTokenStorage.ts` |
| `fetch` API | `apiClient.ts` |

### Next.js

| Concept | Where used in this project |
|---|---|
| App Router | All of `backend/src/app/` |
| Route Handlers (API routes) | `backend/src/app/api/*/route.ts` |
| Server Components (default) | `page.tsx`, `ssg/page.tsx`, `ssr/page.tsx` |
| Client Components (`"use client"`) | `ClientCounter.tsx` |
| Static Generation (SSG) | `rendering/ssg/page.tsx` with `ensureStatic = 'navigation'` |
| Server-Side Rendering (SSR) | `rendering/ssr/page.tsx` with `await connection()` |
| `Metadata` export | SEO metadata in page files |
| Environment variables | `process.env` on the server, `VITE_*` on the client |
| `next/server` → `connection()` | Marks routes as dynamic (never pre-rendered) |

### TypeScript

| Concept | Where used in this project |
|---|---|
| Type aliases and interfaces | `MandiPriceProvider` interface in `types.ts`, DTOs everywhere |
| Generics (`<T>`) | `getJson<T>()`, `postJson<T>()`, `ProviderResult<T>` |
| Enums via `as const` | `SOIL_TYPE_VALUES`, `SEASON_VALUES` etc. |
| Type inference from Zod | `type FarmProfileInput = z.infer<typeof farmProfileSchema>` |
| Union types | `'demo' \| 'live'`, `'rising' \| 'falling' \| 'stable' \| 'insufficient_data'` |
| Optional chaining (`?.`) | Throughout the codebase |
| Nullish coalescing (`??`) | Default values everywhere |
| `Promise<T>` | All async functions |
| `Record<K, V>` | `SOIL_LABELS`, `SEASON_LABELS`, `CONFIDENCE_ORDER` |

### Prisma and Database

| Concept | Where used in this project |
|---|---|
| Prisma schema (`schema.prisma`) | `backend/prisma/schema.prisma` |
| Models, fields, and types | `Crop`, `Market`, `MandiPriceObservation`, `CropSuitabilityRule`, `FarmProfile` |
| Enums in Prisma | `DataStatus`, `PriceUnit`, `Season`, `SoilType`, etc. |
| Relations (one-to-many) | `Crop` → `MandiPriceObservation`, `Market` → `MandiPriceObservation` |
| Unique constraints | `@@unique([cropId, marketId, observedAt])` |
| Database indexes | `@@index([state])`, `@@index([district, state])` |
| Prisma Client queries | `findMany`, `findUnique`, `create`, `count`, `deleteMany`, `groupBy` |
| Transactions/parallel queries | `Promise.all([...findMany(), ...count()])` |
| Migrations | `prisma migrate dev`, `prisma migrate deploy` |
| Singleton pattern | `globalThis` caching in `client.ts` |
| Cascade delete | `onDelete: Cascade` on FK relations |

### API Design

| Concept | Where used in this project |
|---|---|
| REST API design | `GET /api/crops`, `GET /api/mandi-prices`, `POST /api/farm-profile/analyze` |
| HTTP status codes | 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 503 Service Unavailable |
| Request validation (Zod) | `parseJsonBody()`, `parseQuery()` in `validation.ts` |
| Standard response envelope | `{ success, data }` or `{ success, error }` in `response.ts` |
| CORS | `cors.ts`, allowlist-based, no wildcards |
| Error handling | `toErrorResponse()` converts known errors to safe JSON |
| Cache-Control headers | `noStore()` on profile responses |
| Custom request headers | `X-Analysis-Token` for the capability token |

### Security

| Concept | Where used in this project |
|---|---|
| Server-side validation | Zod validates all inputs on the backend |
| Environment variables for secrets | `DATABASE_URL`, `MANDI_PROVIDER_API_KEY`, `AI_API_KEY` |
| SHA-256 hashing | `hashAnalysisToken()` — only hash stored, not the raw token |
| CORS allowlist | `CORS_ALLOWED_ORIGINS` environment variable |
| `Cache-Control: no-store` | `noStore()` on personal profile responses |
| No secrets in API responses | `toErrorResponse()` replaces stack traces with safe messages |
| Body size limit | `MAX_BODY_BYTES = 64KB` check in `parseJsonBody()` |
| `sessionStorage` for sensitive tokens | `analysisTokenStorage.ts` |

### Design Patterns

| Pattern | Where used in this project |
|---|---|
| Provider / Interface pattern | `MandiPriceProvider` interface + demo/live implementations |
| Repository pattern | `repositories.ts` — separates DB queries from business logic |
| Strategy pattern | `getMandiProvider()` picks a strategy from the environment |
| Singleton pattern | Prisma client on `globalThis` |
| DTO (Data Transfer Object) | `FarmProfileDto`, `CropSuggestionDto`, `SellingInsightsDto` |
| Fail-fast / Fail loudly | Unknown provider mode throws instead of falling back |
| Capability-based authorization | Access tokens for private profile access |

---

*This guide was generated from a thorough reading of the actual project codebase. All file paths, function names, and explanations are based on code that exists in the repository.*
