import { count, desc } from 'drizzle-orm';
import { createDb } from './db';
import { fetchFeed, ingestPayload } from './ingest';
import { novelBinCronOptionsFromEnv, novelBinOptionsFromUrl, scrapeNovelBin } from './novelbin';
import { chapters, novels, scrapeRuns } from '../../../database/schema';
import type { Env, ExecutionContextLike, IngestPayload, ScheduledControllerLike } from './types';
import { json } from './utils';

function unauthorized() {
  return json({ error: 'Unauthorized' }, { status: 401 });
}

function requireAuth(request: Request, env: Env) {
  if (!env.INGEST_AUTH_TOKEN) return true;
  const header = request.headers.get('authorization') ?? '';
  return header === `Bearer ${env.INGEST_AUTH_TOKEN}`;
}

async function health(env: Env) {
  const db = createDb(env);
  const [novelCount] = await db.select({ value: count() }).from(novels);
  const [chapterCount] = await db.select({ value: count() }).from(chapters);
  const recentRuns = await db
    .select({
      id: scrapeRuns.id,
      status: scrapeRuns.status,
      trigger: scrapeRuns.trigger,
      novelsSeen: scrapeRuns.novelsSeen,
      chaptersSeen: scrapeRuns.chaptersSeen,
      startedAt: scrapeRuns.startedAt,
      finishedAt: scrapeRuns.finishedAt,
    })
    .from(scrapeRuns)
    .orderBy(desc(scrapeRuns.startedAt))
    .limit(5);

  return json({
    ok: true,
    counts: {
      novels: novelCount?.value ?? 0,
      chapters: chapterCount?.value ?? 0,
    },
    recentRuns,
  });
}

async function handleRequest(request: Request, env: Env) {
  const url = new URL(request.url);

  if (request.method === 'GET' && url.pathname === '/health') {
    return health(env);
  }

  if (request.method === 'POST' && url.pathname === '/ingest') {
    if (!requireAuth(request, env)) return unauthorized();

    const payload = (await request.json()) as IngestPayload;
    const result = await ingestPayload(env, payload, 'manual-http');

    return json({ ok: true, result });
  }

  if (request.method === 'POST' && url.pathname === '/ingest/feed') {
    if (!requireAuth(request, env)) return unauthorized();

    const payload = await fetchFeed(env);
    const result = await ingestPayload(env, payload, 'manual-feed');

    return json({ ok: true, result });
  }

  if (request.method === 'POST' && url.pathname === '/ingest/novelbin') {
    if (!requireAuth(request, env)) return unauthorized();

    const payload = await scrapeNovelBin(env, novelBinOptionsFromUrl(url));
    const result = await ingestPayload(env, payload, 'manual-novelbin');

    return json({ ok: true, result });
  }

  return json(
    {
      ok: true,
      routes: [
        'GET /health',
        'POST /ingest',
        'POST /ingest/feed',
        'POST /ingest/novelbin',
      ],
    },
    { status: 404 },
  );
}

export default {
  async fetch(request: Request, env: Env) {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      console.error('Worker request failed', error);
      return json(
        {
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        },
        { status: 500 },
      );
    }
  },

  async scheduled(controller: ScheduledControllerLike, env: Env, ctx: ExecutionContextLike) {
    ctx.waitUntil(
      fetchScheduledPayload(env)
        .then((payload) => ingestPayload(env, payload, `cron:${controller.cron}`))
        .catch((error) => {
          console.error('Scheduled ingestion failed', error);
        }),
    );
  },
};

function fetchScheduledPayload(env: Env) {
  if (env.SOURCE_KIND === 'novelbin' || env.SOURCE_BASE_URL?.includes('novelbin.com')) {
    return scrapeNovelBin(env, novelBinCronOptionsFromEnv(env));
  }

  return fetchFeed(env);
}
