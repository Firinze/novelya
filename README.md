<div align="center">

<h1>NOVELYA</h1>

[![React Router](https://img.shields.io/badge/React_Router-v7.15_SSR-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Neon PostgreSQL](https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Cloudflare Workers](https://img.shields.io/badge/Ingest-Cloudflare_Workers_+_R2-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-novelya.vercel.app-7C4DFF?style=for-the-badge&logo=vercel&logoColor=white)](https://novelya.vercel.app)
[![Author](https://img.shields.io/badge/Author-Firinze_Gbenito_Dossou-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze)

<br />

### Full-Stack Web Novel Reading, Discovery, and Content Ingestion Platform

**Discover serialized web novels, track your reading progress across devices, customize your chapter reader, and keep catalogs synchronized with an automated Cloudflare Worker and Python ingestion pipeline.**

<br />

<p align="center">
  <strong>English (Active)</strong> &nbsp;|&nbsp; <a href="./README.fr.md">Version Francaise (README.fr.md)</a> &nbsp;|&nbsp; <a href="./docs/deployment.md">Deployment Guide</a> &nbsp;|&nbsp; <a href="./database/README.md">Database &amp; Schema</a>
</p>

</div>

---

> [!NOTE]
> **Live Application**: Novelya is deployed at [novelya.vercel.app](https://novelya.vercel.app). The application runs on React Router v7 with Server-Side Rendering (SSR) backed by Neon Serverless PostgreSQL, while catalog synchronization runs through Cloudflare Workers, Cloudflare R2, and an optional high-throughput local Python importer.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Key Features](#2-key-features)
3. [System Architecture](#3-system-architecture)
4. [Tech Stack](#4-tech-stack)
5. [Application Routes](#5-application-routes)
6. [Quick Start (Local Development)](#6-quick-start-local-development)
7. [NPM / PNPM Scripts Reference](#7-npm--pnpm-scripts-reference)
8. [Project Structure](#8-project-structure)
9. [Additional Documentation](#9-additional-documentation)
10. [Author](#10-author)

---

## 1. Overview

Novelya is a full-stack web novel platform built to combine a distraction-free reading experience with a resilient, idempotent content backend.

It separates concerns cleanly across three layers:
- **Web Application (`app/`)**: Server-rendered React Router v7 interface with authentication, discovery feeds, personal library management, reader customization, and reading analytics.
- **Database Layer (`database/`)**: Normalized PostgreSQL schema managed with Drizzle ORM and a checksum-tracked SQL migration runner.
- **Ingestion Layer (`workers/ingest/` & `scripts/`)**: Automated Cloudflare Worker (scheduled every 3 hours via Cron triggers) alongside a multi-threaded local Python importer for initial full-catalog seeding.

---

## 2. Key Features

### Discovery and Catalog Browsing
- **Dedicated Discovery Feeds**: Dedicated routes for `Home`, `Explore`, `Trending`, `Latest`, `Newly Added`, `Completed`, and `Category` filtering.
- **Instant Search**: Search novels by title, author, genre, tag, and metadata.
- **Rich Novel Pages**: Cover art, synopsis, author details, ratings, chapter counts, tags, reviews, and full chapter index.

### Customizable Chapter Reader
- **Reading Themes**: Switch between `white`, `sepia`, `night`, and `green` palettes.
- **Typography Controls**: Choose font family (`Lora`, `Merriweather`, `Georgia`, `Inter`, `Literata`), font size (`14px` to `32px`), line height (`1.20` to `2.60`), container width (`480px` to `1040px`), and text alignment (`left`, `center`, `justify`).
- **Reading Comfort**: Focus mode, auto-scroll, quote highlighting, and automatic reading progress heartbeats.

### Library, Sessions, and Social Features
- **Personal Shelves**: Organize novels into `reading`, `completed`, `planned`, and `dropped`, plus favorites.
- **Reading Analytics**: Tracks per-chapter progress, scroll position, reading sessions, and daily reading statistics (`reading_day_stats`).
- **Community and Account**: User profiles, collections, user follows, chapter update notifications, reviews, spoiler-aware threaded comments, and achievements.

### Authentication and Security
- **Signed Sessions**: HMAC-SHA256 signed `HttpOnly` session cookie (`novelya_session`, 30-day TTL, `SameSite=Lax`, `Secure` in production) with `timingSafeEqual` verification.
- **Account Flows**: Login, registration, email verification, forgot/reset password, and user onboarding.

### Automated Content Ingestion
- **Cloudflare Worker (`workers/ingest/`)**: Exposes authenticated HTTP endpoints (`POST /ingest`, `POST /ingest/feed`, `POST /ingest/novelbin`) and a scheduled Cron job (`0 */3 * * *`) backed by Cloudflare R2 (`novelya-assets`).
- **Local Python Importer (`scripts/ingest_complete_novelbin.py`)**: Multi-threaded catalog importer with resume state and JSON error reporting, ideal for initial seeding without Worker subrequest limits.
- **Idempotent Writes**: Safe to re-run at any time; existing novels and chapters are updated in place without duplicates.

---

## 3. System Architecture

```mermaid
flowchart TB
  subgraph CLIENT["Reader Browser (Desktop & Mobile)"]
    UI["React Router v7 UI + Customizable Reader"]
  end

  subgraph WEB["Web Application (Vercel / Node SSR)"]
    ROUTES["SSR Loaders & Actions (app/routes/)"]
    AUTH["HMAC-SHA256 Cookie Session (session.server.ts)"]
    MODEL["Server Data Access (novelya.server.ts)"]
  end

  subgraph DB["Neon Serverless PostgreSQL"]
    PG["Drizzle Schema (20+ Tables, Idempotent Upserts)"]
  end

  subgraph INGEST["Content Ingestion Pipeline"]
    WORKER["Cloudflare Worker (Cron every 3h + Bearer API)"]
    R2["Cloudflare R2 Bucket (novelya-assets)"]
    PYTHON["Local Python Importer (Concurrent Full Catalog)"]
  end

  UI --> ROUTES
  ROUTES --> AUTH
  ROUTES --> MODEL
  MODEL --> PG
  WORKER --> PG
  WORKER --> R2
  PYTHON --> PG
```

---

## 4. Tech Stack

| Layer | Technology | Role in Project |
| :--- | :--- | :--- |
| **Framework** | React Router v7.15 (SSR) + Vite 8 | Full-stack routing, loaders, actions, server rendering |
| **Frontend** | React 19, TypeScript 6, CSS Modules | Modular UI, responsive desktop/mobile navigation |
| **Icons & UI** | Tabler Icons, Radix UI, `@dazl/color-scheme` | Accessible UI primitives and light/dark theme switching |
| **Forms** | React Hook Form + Hookform Resolvers | Form validation and state management |
| **ORM & Database** | Drizzle ORM + `@neondatabase/serverless` | Type-safe queries and serverless PostgreSQL connection |
| **Edge Worker** | Cloudflare Workers + Wrangler 4 + R2 | Scheduled incremental ingestion and asset storage |
| **Local Importer** | Python (`requests`, `beautifulsoup4`, `psycopg`) | Multi-threaded initial catalog ingestion |

---

## 5. Application Routes

| Scope | Routes | Purpose |
| :--- | :--- | :--- |
| **Public & Auth** | `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/onboarding` | Landing page and account lifecycle |
| **Discovery** | `/home`, `/explore`, `/search`, `/trending`, `/latest`, `/newly-added`, `/completed`, `/category/:slug` | Authenticated feeds and genre exploration |
| **Novel & Library** | `/novel/:slug`, `/novel/:slug/chapters`, `/library`, `/library/:tab` | Novel metadata, chapter list, personal shelves |
| **Reader & User** | `/reader/:slug/:chapter`, `/notifications`, `/profile`, `/settings`, `/settings/appearance`, `/settings/reader` | Distraction-free reader and user preferences |
| **System** | `/offline`, `/maintenance`, `/500`, `*` (404) | Error boundaries and fallback states |

---

## 6. Quick Start (Local Development)

### Prerequisites
- **Node.js** 20+ (with `pnpm` or `npm`)
- A **Neon PostgreSQL** database (`DATABASE_URL`)
- Optional for ingestion: **Python 3.10+** and **Cloudflare Wrangler**

### Step 1: Clone and Install Dependencies

```bash
git clone https://github.com/Firinze/novelya.git
cd novelya
pnpm install
```

### Step 2: Configure Environment Variables

Create a `.env` file at the repository root:

```env
DATABASE_URL=postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require
SESSION_SECRET=replace-with-a-long-random-secret
NOVELYA_SITE_URL=http://localhost:5173
WORKER_INGEST_URL=https://your-worker.workers.dev/ingest/novelbin
INGEST_AUTH_TOKEN=replace-with-a-strong-bearer-token
```

### Step 3: Apply Database Migrations

```bash
pnpm run db:migrate
```

This runs [scripts/migrate-database.mjs](./scripts/migrate-database.mjs), applies SQL files from [database/migrations/](./database/migrations/), and records checksums in `novelya_internal.migrations`.

### Step 4: Start the Development Server

```bash
pnpm run dev
```

Open `http://localhost:5173` in your browser.

---

## 7. NPM / PNPM Scripts Reference

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `pnpm run dev` | Start React Router v7 dev server with HMR |
| `build` | `pnpm run build` | Build client and SSR server bundles |
| `start` | `pnpm run start` | Serve the production build via `react-router-serve` |
| `typecheck` | `pnpm run typecheck` | Run React Router typegen, app `tsc`, and worker `tsc` |
| `db:generate` | `pnpm run db:generate` | Generate Drizzle SQL migrations from `database/schema.ts` |
| `db:migrate` | `pnpm run db:migrate` | Apply pending SQL migrations to Neon PostgreSQL |
| `worker:dev` | `pnpm run worker:dev` | Run the Cloudflare ingestion worker locally |
| `worker:deploy` | `pnpm run worker:deploy` | Deploy the ingestion worker to Cloudflare |
| `worker:typecheck` | `pnpm run worker:typecheck` | Typecheck `workers/ingest/` |
| `ingest:python` | `pnpm run ingest:python` | Run the concurrent Python catalog importer |
| `ingest:worker` | `pnpm run ingest:worker` | Trigger batch ingestion via the deployed Worker |
| `ingest:local` | `pnpm run ingest:local` | Import a local `novels_data` JSON export to the worker |

---

## 8. Project Structure

```text
novelya/
|-- app/
|   |-- components/         # Shared layout (topbar, sidebar, bottom-nav, footer, UI cards)
|   |-- data/               # Navigation configuration
|   |-- hooks/              # Responsive hooks (use-mobile)
|   |-- lib/                # Server utilities (db.server.ts, env.server.ts, session.server.ts)
|   |-- models/             # Server queries and mutations (novelya.server.ts)
|   |-- routes/             # All public, authenticated, reader, and settings routes
|   |-- styles/             # Global CSS, reset, and theme variables
|   |-- root.tsx            # Document shell, fonts, color scheme, global loading bar
|   -- routes.ts           # Route configuration
|-- database/
|   |-- migrations/         # Versioned PostgreSQL SQL migrations
|   |-- schema.ts           # Complete Drizzle ORM schema
|   -- README.md           # Database & ingestion reference
|-- docs/
|   -- deployment.md       # Vercel, Cloudflare Worker, and ingestion runbook
|-- scripts/                # Migration runner, Python importer, worker sync scripts
|-- workers/
|   -- ingest/             # Cloudflare Worker (Wrangler config + TypeScript source)
|-- drizzle.config.ts
|-- package.json
|-- react-router.config.ts
-- vite.config.ts
```

---

## 9. Additional Documentation

- [Deployment and Ingestion Guide (docs/deployment.md)](./docs/deployment.md): Vercel environment setup, Cloudflare R2 and Worker secrets, initial local Python import, batch worker sync, and Cron configuration.
- [Database and Content Backend (database/README.md)](./database/README.md): Drizzle schema overview, migration workflow, and worker ingestion API endpoints.

---

## 10. Author

<div align="center">

### Designed and Engineered by

**Firinze Gbenito Dossou**

[![GitHub](https://img.shields.io/badge/GitHub-Firinze-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze)
[![Repository](https://img.shields.io/badge/Repository-novelya-7C4DFF?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze/novelya)
[![Live App](https://img.shields.io/badge/Live-novelya.vercel.app-00E599?style=for-the-badge&logo=vercel&logoColor=black)](https://novelya.vercel.app)

</div>
