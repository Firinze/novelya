import type { IncomingChapter, IncomingNovel, IngestPayload, NormalizedChapter, NormalizedNovel, SourcePayload } from './types';
import {
  countWords,
  normalizeStatus,
  normalizeText,
  normalizeUrl,
  parseInteger,
  parseNumber,
  sha256,
  slugify,
} from './utils';

export function normalizeSource(source?: SourcePayload) {
  const baseUrl = normalizeText(source?.baseUrl) || 'https://authorized-source.local';
  const key = normalizeText(source?.key) || slugify(new URL(baseUrl).hostname, 'authorized-source');

  return {
    key,
    name: normalizeText(source?.name) || key,
    baseUrl,
    rightsPolicy: normalizeText(source?.rightsPolicy) || 'licensed_or_owned',
  };
}

export async function normalizePayload(payload: IngestPayload, maxNovels?: number) {
  const source = normalizeSource(payload.source);
  const novels = await Promise.all(
    payload.novels.slice(0, maxNovels ?? payload.novels.length).map((novel) => normalizeNovel(novel, source.baseUrl)),
  );

  return { source, novels };
}

async function normalizeNovel(novel: IncomingNovel, baseUrl: string): Promise<NormalizedNovel> {
  const title = normalizeText(novel.title);
  const url = normalizeUrl(normalizeText(novel.url), baseUrl);
  const uniqueSlug = `${slugify(novel.slug || title)}-${(await sha256(url)).slice(0, 8)}`;
  const chapters = await Promise.all((novel.chapters ?? []).map((chapter, index) => normalizeChapter(chapter, index, url)));
  const ratingNumber = parseNumber(novel.rating);

  return {
    title,
    slug: uniqueSlug,
    normalizedTitle: title.toLowerCase(),
    url,
    sourceNovelId: normalizeText(novel.sourceNovelId ?? novel.novel_id) || undefined,
    author: normalizeText(novel.author) || undefined,
    genres: uniqueStrings(novel.genres ?? []),
    tags: uniqueStrings(novel.tags ?? []),
    status: normalizeStatus(novel.status),
    rating: ratingNumber === undefined ? undefined : ratingNumber.toFixed(2),
    ratingText: normalizeText(novel.rating) || undefined,
    reviewsCount: parseInteger(novel.reviews),
    description: normalizeText(novel.description),
    coverUrl: normalizeText(novel.coverUrl ?? novel.cover_url ?? novel.cover) || undefined,
    readNowUrl: normalizeUrl(normalizeText(novel.readNowUrl ?? novel.read_now_url), url) || undefined,
    chaptersCount: novel.chaptersCount ?? novel.chapters_count ?? chapters.length,
    isNew: Boolean(novel.isNew ?? novel.is_new),
    badges: novel.badges ?? [],
    chapters,
    metadata: {
      ...novel.metadata,
      latestChapter: novel.latest_chapter,
    },
  };
}

async function normalizeChapter(chapter: IncomingChapter, index: number, novelUrl: string): Promise<NormalizedChapter> {
  const title = normalizeText(chapter.title) || `Chapter ${index + 1}`;
  const url = normalizeUrl(normalizeText(chapter.url), novelUrl);
  const content = normalizeText(chapter.content ?? chapter.contentHtml);
  const contentHash = content ? await sha256(content) : undefined;
  const number = chapter.number && chapter.number > 0 ? chapter.number : index + 1;

  return {
    number,
    sourceChapterId: normalizeText(chapter.sourceChapterId ?? chapter.chapter_id) || undefined,
    title,
    url,
    slug: `${String(number).padStart(5, '0')}-${slugify(title)}`,
    content,
    contentHash,
    wordCount: countWords(content),
    isLocked: false,
    publishedAt: chapter.publishedAt ? new Date(chapter.publishedAt) : undefined,
  };
}

function uniqueStrings(items: string[]) {
  return [...new Set(items.map((item) => normalizeText(item)).filter(Boolean))];
}
