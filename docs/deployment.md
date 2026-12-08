# Novelya Deployment and Ingestion Runbook

This guide covers deploying the Novelya web application to Vercel, deploying the ingestion Worker to Cloudflare, and running initial or incremental catalog synchronization.

---

## 1. Web Application Deployment (Vercel)

Configure the following environment variables in your Vercel project settings:

```text
DATABASE_URL=postgresql://...
SESSION_SECRET=<long-random-secret>
NOVELYA_SITE_URL=https://novelya.eu.cc
WORKER_INGEST_URL=https://<your-worker-domain>/ingest/novelbin
INGEST_AUTH_TOKEN=<same-token-as-cloudflare-worker>
```

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string used by Drizzle ORM |
| `SESSION_SECRET` | Yes (Production) | Secret key for signing `novelya_session` cookies (HMAC-SHA256) |
| `NOVELYA_SITE_URL` | Recommended | Canonical public URL of the web application |
| `WORKER_INGEST_URL` | Optional | Worker ingestion endpoint for manual triggers or admin actions |
| `INGEST_AUTH_TOKEN` | Optional | Bearer token matching the Cloudflare Worker `INGEST_AUTH_TOKEN` secret |

> [!IMPORTANT]
> In production (`NODE_ENV=production`), `app/lib/session.server.ts` throws an error if `SESSION_SECRET` is not set.

---

## 2. Cloudflare Worker and R2 Setup

### Step 1: Create the R2 Bucket (One-Time Setup)

```bash
pnpm wrangler r2 bucket create novelya-assets
```

### Step 2: Configure Worker Secrets

Never commit secrets in `wrangler.toml`. Store them securely using Wrangler:

```bash
pnpm wrangler secret put DATABASE_URL --config workers/ingest/wrangler.toml
pnpm wrangler secret put INGEST_AUTH_TOKEN --config workers/ingest/wrangler.toml
```

Optional, if using a JSON feed source instead of direct scraping:

```bash
pnpm wrangler secret put SOURCE_FEED_URL --config workers/ingest/wrangler.toml
```

### Step 3: Deploy the Worker

```bash
pnpm run worker:deploy
```

To run and test the Worker locally before deploying:

```bash
pnpm run worker:dev
```

---

## 3. Initial Full Catalog Ingestion (Local Python Importer)

For the first full catalog import, use the local Python importer ([scripts/ingest_complete_novelbin.py](../scripts/ingest_complete_novelbin.py)). It writes directly to Neon PostgreSQL using `psycopg` and is not constrained by Cloudflare Worker subrequest limits.

### Install Python Dependencies

```bash
python -m pip install -r scripts/requirements-ingest.txt
```

Dependencies installed: `beautifulsoup4`, `psycopg[binary]`, `requests`.

### Run Full Catalog Import

```bash
pnpm run ingest:python -- --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10
```

Without any `--max-*` limit flag, the script walks every available listing page, every discovered novel, and every chapter index. It tracks resume progress in `novelbin_local_ingest_state.json` and writes missing chapters or errors to `novelbin_local_ingest_report.json`.

### Common Command Variants

```bash
# Quick smoke test (1 page, 1 novel, 1 chapter)
pnpm run ingest:python -- --max-pages=1 --max-novels=1 --max-chapters-per-novel=1

# Resume after interruption
pnpm run ingest:python -- --resume --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10

# Refresh metadata without re-fetching existing chapter content
pnpm run ingest:python -- --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10

# Force refresh of all chapter content
pnpm run ingest:python -- --force-content --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10
```

Because upserts are idempotent, re-running the importer updates existing records cleanly without creating duplicates.

---

## 4. Batch Worker Ingestion

Once the Cloudflare Worker is deployed, you can run controlled incremental syncs using [scripts/run-novelbin-worker-sync.mjs](../scripts/run-novelbin-worker-sync.mjs):

```bash
WORKER_INGEST_URL="https://<your-worker-domain>/ingest/novelbin" \
INGEST_AUTH_TOKEN="<INGEST_AUTH_TOKEN>" \
pnpm run ingest:worker -- --batch-pages=1 --novels=5 --chapters=1 --content=true
```

Quick smoke test (single batch):

```bash
pnpm run ingest:worker -- --max-batches=1 --batch-pages=1 --novels=1 --chapters=1 --content=true
```

---

## 5. Scheduled Ingestion (Cron)

The Worker cron trigger is configured in [workers/ingest/wrangler.toml](../workers/ingest/wrangler.toml) to run every 3 hours:

```toml
crons = ["0 */3 * * *"]
```

Manual ingestion endpoints remain configurable via query parameters, while scheduled Cron runs use conservative limits to stay within Cloudflare Worker subrequest quotas:

```text
NOVELBIN_CRON_MAX_PAGES=1
NOVELBIN_CRON_MAX_NOVELS=5
NOVELBIN_CRON_MAX_CHAPTERS_PER_NOVEL=1
```

This keeps newly updated novels fresh after the initial Python seeding without re-scraping the entire catalog every 3 hours. For larger worker batches (such as `--chapters=all`), use a plan with higher subrequest limits or iterate with smaller batch parameters.
