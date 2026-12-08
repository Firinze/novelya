# Novelya Database and Content Backend

This directory contains the Neon PostgreSQL schema ([schema.ts](./schema.ts)) and versioned SQL migrations ([migrations/](./migrations/)) shared between the React Router v7 web application and the Cloudflare Worker ingestion pipeline.

---

## 1. Environment and Secrets

Never commit real database credentials. Set `DATABASE_URL` in your local `.env` file or shell environment:

```bash
DATABASE_URL="postgresql://..."
```

For the Cloudflare Worker:

```bash
npx wrangler secret put DATABASE_URL --config workers/ingest/wrangler.toml
npx wrangler secret put INGEST_AUTH_TOKEN --config workers/ingest/wrangler.toml
```

---

## 2. Database Schema Overview

The schema defined in [database/schema.ts](./schema.ts) is organized across four functional domains:

| Domain | Tables | Responsibility |
| :--- | :--- | :--- |
| **Catalog & Ingestion** | `sources`, `assets`, `novels`, `genres`, `tags`, `novel_genres`, `novel_tags`, `chapters`, `scrape_runs`, `novel_stats` | Source policies, R2 asset references, novels, chapter text/hashes, taxonomy, and ingestion run logs |
| **Users & Preferences** | `users`, `user_profiles`, `user_settings` | Accounts, public profiles, UI theme, and reader typography/layout preferences |
| **Library & Analytics** | `library_items`, `reading_progress`, `reading_sessions`, `reading_day_stats` | Shelves (`reading`, `completed`, `planned`, `dropped`), scroll position, time spent, and daily streaks |
| **Social & Engagement** | `notifications`, `reviews`, `comments`, `collections`, `collection_items`, `follows`, `achievements`, `user_achievements` | Chapter alerts, ratings, spoiler-aware threaded comments, custom lists, social graph, and badges |

---

## 3. Migrations Workflow

Apply all pending SQL migrations to your Neon database:

```bash
pnpm run db:migrate
```

The migration runner ([scripts/migrate-database.mjs](../scripts/migrate-database.mjs)) stores applied filenames and SHA-256 checksums in `novelya_internal.migrations`, making repeated runs safe and idempotent.

When you modify `database/schema.ts`, generate a new migration file with Drizzle Kit:

```bash
pnpm run db:generate
```

---

## 4. Worker Ingestion Endpoints

The Cloudflare Worker ([workers/ingest/src/index.ts](../workers/ingest/src/index.ts)) exposes the following endpoints:

| Method & Path | Auth | Description |
| :--- | :--- | :--- |
| `GET /health` | Public | Returns novel and chapter counts alongside the 5 most recent `scrape_runs` |
| `POST /ingest` | Bearer token | Ingests a structured JSON payload directly into PostgreSQL |
| `POST /ingest/feed` | Bearer token | Fetches and ingests from `SOURCE_FEED_URL` |
| `POST /ingest/novelbin` | Bearer token | Scrapes and ingests NovelBin (supports `?pages=1&novels=1&chapters=1&content=true`) |

### Local JSON Export Import

To import an existing local `novels_data` export directory through the worker:

```bash
WORKER_INGEST_URL="http://127.0.0.1:8787/ingest" \
INGEST_AUTH_TOKEN="..." \
pnpm run ingest:local -- novels_data
```

### Idempotency Guarantees

Uniqueness constraints on `(source_id, original_url)`, `(source_id, source_novel_id)`, `(novel_id, number)`, and `(novel_id, original_url)` ensure that re-running any import updates existing novels and chapters in place without introducing duplicates.
