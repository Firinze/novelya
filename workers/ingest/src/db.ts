import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, sql } from 'drizzle-orm';
import {
  assets,
  chapters,
  genres,
  novelGenres,
  novels,
  novelTags,
  scrapeRuns,
  sources,
  tags,
} from '../../../database/schema';
import type { Env, NormalizedChapter, NormalizedNovel } from './types';
import { extensionFromContentType, sha256, slugify } from './utils';

export function createDb(env: Env) {
  const sql = neon(env.DATABASE_URL);
  return drizzle(sql);
}

export type Db = ReturnType<typeof createDb>;

export async function upsertSource(
  db: Db,
  source: { key: string; name: string; baseUrl: string; rightsPolicy: string },
) {
  const [row] = await db
    .insert(sources)
    .values({
      key: source.key,
      name: source.name,
      baseUrl: source.baseUrl,
      rightsPolicy: source.rightsPolicy,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: sources.key,
      set: {
        name: source.name,
        baseUrl: source.baseUrl,
        rightsPolicy: source.rightsPolicy,
        enabled: true,
        updatedAt: new Date(),
      },
    })
    .returning({ id: sources.id });

  return row.id;
}

export async function startRun(db: Db, sourceId: string, trigger: string) {
  const [run] = await db
    .insert(scrapeRuns)
    .values({ sourceId, trigger, status: 'running' })
    .returning({ id: scrapeRuns.id });

  return run.id;
}

export async function finishRun(
  db: Db,
  runId: string,
  status: 'success' | 'partial' | 'failed',
  counts: { novelsSeen: number; chaptersSeen: number; errors: Array<Record<string, unknown>> },
) {
  await db
    .update(scrapeRuns)
    .set({
      status,
      novelsSeen: counts.novelsSeen,
      chaptersSeen: counts.chaptersSeen,
      errors: counts.errors,
      finishedAt: new Date(),
    })
    .where(eq(scrapeRuns.id, runId));
}

export async function upsertNovel(db: Db, sourceId: string, novel: NormalizedNovel, coverAssetId?: string) {
  const [row] = await db
    .insert(novels)
    .values({
      sourceId,
      sourceNovelId: novel.sourceNovelId,
      slug: novel.slug,
      title: novel.title,
      normalizedTitle: novel.normalizedTitle,
      originalUrl: novel.url,
      authorName: novel.author,
      description: novel.description,
      status: novel.status,
      rating: novel.rating,
      ratingText: novel.ratingText,
      reviewsCount: novel.reviewsCount,
      chaptersCount: novel.chaptersCount,
      coverAssetId,
      coverUrl: novel.coverUrl,
      readNowUrl: novel.readNowUrl,
      isNew: novel.isNew,
      badges: novel.badges,
      metadata: novel.metadata,
      lastSeenAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [novels.sourceId, novels.originalUrl],
      set: {
        sourceNovelId: novel.sourceNovelId,
        title: novel.title,
        normalizedTitle: novel.normalizedTitle,
        authorName: novel.author,
        description: novel.description,
        status: novel.status,
        rating: novel.rating,
        ratingText: novel.ratingText,
        reviewsCount: novel.reviewsCount,
        chaptersCount: novel.chaptersCount,
        coverAssetId,
        coverUrl: novel.coverUrl,
        readNowUrl: novel.readNowUrl,
        isNew: novel.isNew,
        badges: novel.badges,
        metadata: novel.metadata,
        lastSeenAt: new Date(),
        updatedAt: new Date(),
      },
    })
    .returning({ id: novels.id });

  return row.id;
}

export async function syncGenres(db: Db, novelId: string, names: string[]) {
  const values = uniqueTaxonomyValues(names);
  if (values.length === 0) return;

  const genreRows = await db
    .insert(genres)
    .values(values)
    .onConflictDoUpdate({
      target: genres.slug,
      set: { name: sql`excluded.name` },
    })
    .returning({ id: genres.id });

  if (genreRows.length === 0) return;

  await db
    .insert(novelGenres)
    .values(genreRows.map((genre) => ({ novelId, genreId: genre.id })))
    .onConflictDoNothing();
}

export async function syncTags(db: Db, novelId: string, names: string[]) {
  const values = uniqueTaxonomyValues(names);
  if (values.length === 0) return;

  const tagRows = await db
    .insert(tags)
    .values(values)
    .onConflictDoUpdate({
      target: tags.slug,
      set: { name: sql`excluded.name` },
    })
    .returning({ id: tags.id });

  if (tagRows.length === 0) return;

  await db
    .insert(novelTags)
    .values(tagRows.map((tag) => ({ novelId, tagId: tag.id })))
    .onConflictDoNothing();
}

function uniqueTaxonomyValues(names: string[]) {
  const values = new Map<string, { name: string; slug: string }>();

  for (const rawName of names) {
    const name = rawName.trim();
    const slug = slugify(name);
    if (name && slug) values.set(slug, { name, slug });
  }

  return [...values.values()];
}

export async function upsertChapter(db: Db, novelId: string, chapter: NormalizedChapter, contentAssetId?: string) {
  await db
    .insert(chapters)
    .values({
      novelId,
      sourceChapterId: chapter.sourceChapterId,
      number: chapter.number,
      slug: chapter.slug,
      title: chapter.title,
      originalUrl: chapter.url,
      content: chapter.content,
      contentHash: chapter.contentHash,
      wordCount: chapter.wordCount,
      contentAssetId,
      isLocked: false,
      publishedAt: chapter.publishedAt,
      scrapedAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [chapters.novelId, chapters.number],
      set: {
        sourceChapterId: chapter.sourceChapterId,
        slug: chapter.slug,
        title: chapter.title,
        originalUrl: chapter.url,
        content: chapter.content,
        contentHash: chapter.contentHash,
        wordCount: chapter.wordCount,
        contentAssetId,
        isLocked: false,
        publishedAt: chapter.publishedAt,
        scrapedAt: new Date(),
        updatedAt: new Date(),
      },
    });
}

export async function upsertAssetRecord(
  db: Db,
  sourceId: string,
  values: {
    bucket: string;
    objectKey: string;
    originalUrl?: string;
    contentType?: string;
    byteSize?: number;
    checksum?: string;
    metadata?: Record<string, unknown>;
  },
) {
  const [asset] = await db
    .insert(assets)
    .values({
      sourceId,
      bucket: values.bucket,
      objectKey: values.objectKey,
      originalUrl: values.originalUrl,
      contentType: values.contentType,
      byteSize: values.byteSize,
      checksum: values.checksum,
      metadata: values.metadata ?? {},
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: assets.objectKey,
      set: {
        originalUrl: values.originalUrl,
        contentType: values.contentType,
        byteSize: values.byteSize,
        checksum: values.checksum,
        metadata: values.metadata ?? {},
        updatedAt: new Date(),
      },
    })
    .returning({ id: assets.id });

  return asset.id;
}

export async function storeRemoteCover(env: Env, db: Db, sourceId: string, novel: NormalizedNovel) {
  if (!env.CONTENT_BUCKET || !novel.coverUrl) return undefined;

  const response = await fetch(novel.coverUrl, {
    headers: {
      accept: 'image/avif,image/webp,image/png,image/jpeg,image/*,*/*;q=0.8',
      'user-agent': 'NovelyaIngest/1.0',
    },
  });

  if (!response.ok) return undefined;

  const bytes = await response.arrayBuffer();
  const checksum = await sha256(bytes);
  const contentType = response.headers.get('content-type') ?? 'application/octet-stream';
  const extension = extensionFromContentType(contentType, 'jpg');
  const objectKey = `covers/${novel.slug}.${extension}`;

  await env.CONTENT_BUCKET.put(objectKey, bytes, {
    httpMetadata: { contentType },
    customMetadata: {
      source: sourceId,
      checksum,
    },
  });

  return upsertAssetRecord(db, sourceId, {
    bucket: env.ASSET_BUCKET_NAME ?? 'novelya-assets',
    objectKey,
    originalUrl: novel.coverUrl,
    contentType,
    byteSize: bytes.byteLength,
    checksum,
  });
}

export async function storeChapterText(env: Env, db: Db, sourceId: string, novel: NormalizedNovel, chapter: NormalizedChapter) {
  if (!env.CONTENT_BUCKET || env.STORE_CHAPTER_TEXT_IN_R2 !== 'true' || !chapter.content) return undefined;

  const objectKey = `chapters/${novel.slug}/${chapter.slug}.txt`;

  await env.CONTENT_BUCKET.put(objectKey, chapter.content, {
    httpMetadata: { contentType: 'text/plain; charset=utf-8' },
    customMetadata: {
      source: sourceId,
      checksum: chapter.contentHash ?? '',
    },
  });

  return upsertAssetRecord(db, sourceId, {
    bucket: env.ASSET_BUCKET_NAME ?? 'novelya-assets',
    objectKey,
    originalUrl: chapter.url,
    contentType: 'text/plain; charset=utf-8',
    byteSize: new TextEncoder().encode(chapter.content).byteLength,
    checksum: chapter.contentHash,
  });
}
