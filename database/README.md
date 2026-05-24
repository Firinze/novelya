# Novelya Content Backend

This folder contains the Neon/Postgres data model used by the Cloudflare ingestion worker.

## Environment

Never commit real credentials. Put the Neon URL in your shell or Cloudflare secret:

```bash
DATABASE_URL="postgresql://..."
```

For Cloudflare Workers:

```bash
npx wrangler secret put DATABASE_URL --config workers/ingest/wrangler.toml
npx wrangler secret put INGEST_AUTH_TOKEN --config workers/ingest/wrangler.toml
```

## Database

Apply the initial schema. The migration runner records applied files in
`novelya_internal.migrations`, so rerunning it is safe:

```bash
npm run db:migrate
```

Generate future Drizzle migrations after editing `database/schema.ts`:

```bash
npm run db:generate
```

## Ingestion

The worker accepts JSON payloads at:

```text
POST /ingest
```

NovelBin ingestion is available at:

```text
POST /ingest/novelbin
POST /ingest/novelbin?pages=1&novels=1&chapters=1&content=true
```

Scheduled ingestion runs every 3 hours through the cron in `workers/ingest/wrangler.toml`.
With `SOURCE_KIND=novelbin`, the cron scrapes NovelBin directly. Configure `SOURCE_FEED_URL`
only if you want to use a JSON feed instead.

For a first local import from an existing `novels_data` export:

```bash
WORKER_INGEST_URL="http://127.0.0.1:8787/ingest" \
INGEST_AUTH_TOKEN="..." \
npm run ingest:local -- novels_data
```

The schema is idempotent by source URL, source novel id, chapter number, and chapter URL, so repeating the same import updates existing rows instead of creating duplicates.
