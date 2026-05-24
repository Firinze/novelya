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

## First full ingestion

After the worker is deployed, run the first NovelBin sync in batches:

```bash
WORKER_INGEST_URL="https://<your-worker-domain>/ingest/novelbin" \
INGEST_AUTH_TOKEN="<INGEST_AUTH_TOKEN>" \
pnpm run ingest:worker -- --batch-pages=1 --novels=5 --chapters=1 --content=true
```

The schema is idempotent, so re-running the command updates existing novels and chapters
without creating duplicates.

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
