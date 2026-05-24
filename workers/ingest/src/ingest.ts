import {
  createDb,
  finishRun,
  startRun,
  storeChapterText,
  storeRemoteCover,
  syncGenres,
  syncTags,
  upsertChapter,
  upsertNovel,
  upsertSource,
} from './db';
import { normalizePayload } from './normalize';
import type { Env, IngestPayload, IngestResult } from './types';

export async function ingestPayload(env: Env, payload: IngestPayload, trigger: string): Promise<IngestResult> {
  const maxNovels = env.INGEST_MAX_NOVELS ? Number.parseInt(env.INGEST_MAX_NOVELS, 10) : undefined;
  const normalized = await normalizePayload(payload, Number.isFinite(maxNovels) ? maxNovels : undefined);
  const db = createDb(env);
  const sourceId = await upsertSource(db, normalized.source);
  const runId = await startRun(db, sourceId, trigger);
  const errors: Array<Record<string, unknown>> = [];
  let chaptersSeen = 0;

  try {
    for (const novel of normalized.novels) {
      try {
        const coverAssetId = await storeRemoteCover(env, db, sourceId, novel);
        const novelId = await upsertNovel(db, sourceId, novel, coverAssetId);

        await syncGenres(db, novelId, novel.genres);
        await syncTags(db, novelId, novel.tags);

        for (const chapter of novel.chapters) {
          try {
            const contentAssetId = await storeChapterText(env, db, sourceId, novel, chapter);
            await upsertChapter(db, novelId, chapter, contentAssetId);
            chaptersSeen += 1;
          } catch (error) {
            errors.push({
              type: 'chapter',
              novel: novel.title,
              chapter: chapter.title,
              message: errorMessage(error),
            });
          }
        }
      } catch (error) {
        errors.push({
          type: 'novel',
          novel: novel.title,
          message: errorMessage(error),
        });
      }
    }

    await finishRun(db, runId, errors.length > 0 ? 'partial' : 'success', {
      novelsSeen: normalized.novels.length,
      chaptersSeen,
      errors,
    });
  } catch (error) {
    errors.push({
      type: 'run',
      message: errorMessage(error),
    });

    await finishRun(db, runId, 'failed', {
      novelsSeen: normalized.novels.length,
      chaptersSeen,
      errors,
    });

    throw error;
  }

  return {
    sourceId,
    runId,
    novelsSeen: normalized.novels.length,
    chaptersSeen,
    errors,
  };
}

function errorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.length > 700 ? `${message.slice(0, 700)}...` : message;
}

export async function fetchFeed(env: Env): Promise<IngestPayload> {
  if (!env.SOURCE_FEED_URL) {
    throw new Error('SOURCE_FEED_URL is not configured. Use POST /ingest or configure an authorized JSON feed.');
  }

  const response = await fetch(env.SOURCE_FEED_URL, {
    headers: {
      accept: 'application/json',
      'user-agent': 'NovelyaIngest/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Feed fetch failed: ${response.status} ${response.statusText}`);
  }

  const feed = (await response.json()) as IngestPayload;

  return {
    source: {
      key: env.SOURCE_KEY,
      name: env.SOURCE_NAME,
      baseUrl: env.SOURCE_BASE_URL,
      rightsPolicy: env.SOURCE_RIGHTS_POLICY,
      ...feed.source,
    },
    novels: feed.novels,
  };
}
