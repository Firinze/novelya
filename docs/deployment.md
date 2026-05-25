# Novelya Deployment

## Vercel app

Set these environment variables in Vercel:

```text
DATABASE_URL=postgresql://...
SESSION_SECRET=<long-random-secret>
NOVELYA_SITE_URL=https://novelya.eu.cc
WORKER_INGEST_URL=https://<your-worker-domain>/ingest/novelbin
INGEST_AUTH_TOKEN=<same-token-as-cloudflare-worker>
```

`DATABASE_URL` and `SESSION_SECRET` are required by the app. `WORKER_INGEST_URL` and
`INGEST_AUTH_TOKEN` are for authenticated manual ingestion or future admin actions.

## Cloudflare Worker

Create the R2 bucket once:

```bash
pnpm wrangler r2 bucket create novelya-assets
```

Set secrets on the worker:

```bash
pnpm wrangler secret put DATABASE_URL --config workers/ingest/wrangler.toml
pnpm wrangler secret put INGEST_AUTH_TOKEN --config workers/ingest/wrangler.toml
```

Deploy:

```bash
pnpm run worker:deploy
```

## First full ingestion locally

For the initial full catalog import, prefer the local Python importer. It writes directly
to Neon and is not limited by Cloudflare Worker subrequests:

```bash
python -m pip install -r scripts/requirements-ingest.txt
pnpm run ingest:python -- --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10
```

With no `max-*` flag, this command walks every available latest page, every novel it
finds, and every chapter index returned by NovelBin. It prints page, novel, and chapter
progress, writes resume state to `novelbin_local_ingest_state.json`, and writes the full
missing/error report to `novelbin_local_ingest_report.json`.

Useful variants:

```bash
# Smoke test
pnpm run ingest:python -- --max-pages=1 --max-novels=1 --max-chapters-per-novel=1

# Resume after interruption
pnpm run ingest:python -- --resume --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10

# Resume and print one chapter log every 10 chapters instead of every chapter
pnpm run ingest:python -- --resume --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10

# Refresh metadata without re-fetching existing chapter text
pnpm run ingest:python -- --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10

# Force chapter text refresh
pnpm run ingest:python -- --force-content --delay=0.05 --novel-workers=4 --chapter-workers=8 --chapter-log-every=10
```

The schema is idempotent, so re-running the command updates existing novels and chapters
without creating duplicates.

## Worker ingestion

After the worker is deployed, it can also sync NovelBin in conservative batches:

```bash
WORKER_INGEST_URL="https://<your-worker-domain>/ingest/novelbin" \
INGEST_AUTH_TOKEN="<INGEST_AUTH_TOKEN>" \
pnpm run ingest:worker -- --batch-pages=1 --novels=5 --chapters=1 --content=true
```

For a quick smoke test:

```bash
pnpm run ingest:worker -- --max-batches=1 --batch-pages=1 --novels=1 --chapters=1 --content=true
```

## Scheduled ingestion

The worker cron is already configured to run every 3 hours:

```toml
crons = ["0 */3 * * *"]
```

Manual ingestion stays unlimited. The scheduled run uses the latest pages only by default:

```text
NOVELBIN_CRON_MAX_PAGES=1
NOVELBIN_CRON_MAX_NOVELS=5
NOVELBIN_CRON_MAX_CHAPTERS_PER_NOVEL=1
```

This keeps the site fresh after the first full sync without re-scraping the whole catalog
every 3 hours.

The current Cloudflare plan limit is the reason these worker batches are conservative.
For larger batches such as `--chapters=all`, use a higher Worker subrequest limit or run
smaller batches repeatedly.
