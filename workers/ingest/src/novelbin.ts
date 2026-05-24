import { parse, type HTMLElement } from 'node-html-parser';
import type { Env, IncomingChapter, IncomingNovel, IngestPayload } from './types';
import { normalizeText, normalizeUrl, parseInteger } from './utils';

const DEFAULT_BASE_URL = 'https://novelbin.com';
const DEFAULT_START_URL = `${DEFAULT_BASE_URL}/sort/latest`;

type NovelBinOptions = {
  startUrl?: string;
  baseUrl?: string;
  startPage?: number;
  maxPages?: number;
  maxNovels?: number;
  maxChaptersPerNovel?: number;
  fetchChapterContent?: boolean;
  requestDelayMs?: number;
};

type NovelPreview = IncomingNovel & {
  cover_preview?: string;
  author_preview?: string;
};

function cleanText(element: HTMLElement | null | undefined) {
  if (!element) return '';
  return normalizeText(element.structuredText || element.textContent);
}

function attr(element: HTMLElement | null | undefined, name: string) {
  return normalizeText(element?.getAttribute(name));
}

function first(root: HTMLElement, selectors: string[]) {
  for (const selector of selectors) {
    const match = root.querySelector(selector);
    if (match) return match;
  }

  return null;
}

function numberFromEnv(value: string | undefined, fallback: number) {
  if (!value) return fallback;
  if (value.toLowerCase() === 'all') return 0;

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function boolFromEnv(value: string | undefined, fallback: boolean) {
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

function pageUrl(startUrl: string, page: number) {
  if (page <= 1) return startUrl;

  const url = new URL(startUrl);
  url.searchParams.set('page', String(page));
  return url.toString();
}

function absoluteUrl(url: string, baseUrl: string) {
  return normalizeUrl(url, baseUrl);
}

function getImageUrl(image: HTMLElement | null, baseUrl: string) {
  if (!image) return '';

  for (const name of ['data-src', 'data-original', 'data-lazy-src', 'src']) {
    const value = attr(image, name);

    if (value && !value.startsWith('data:image')) {
      return absoluteUrl(value, baseUrl);
    }
  }

  return '';
}

function extractBadges(row: HTMLElement) {
  return row.querySelectorAll('.label-title').map((badge) => {
    const classes = attr(badge, 'class')
      .split(/\s+/)
      .filter((className) => className && className !== 'label-title');

    return {
      classes,
      text: cleanText(badge),
    };
  });
}

function extractListItemStatus(root: HTMLElement) {
  for (const item of root.querySelectorAll('.info-meta li')) {
    const text = cleanText(item).toLowerCase();

    if (!text.includes('status')) {
      continue;
    }

    const linkText = cleanText(item.querySelector('a'));
    return linkText || cleanText(item).replace(/status\s*:?\s*/i, '');
  }

  return '';
}

function extractListItemAuthor(root: HTMLElement) {
  for (const item of root.querySelectorAll('.info-meta li')) {
    const text = cleanText(item).toLowerCase();

    if (!text.includes('author')) {
      continue;
    }

    const linkText = cleanText(item.querySelector('a'));
    return linkText || cleanText(item).replace(/author\s*:?\s*/i, '');
  }

  return '';
}

async function sleep(ms: number) {
  if (ms <= 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHtml(url: string, referer = DEFAULT_BASE_URL) {
  const response = await fetch(url, {
    headers: {
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      referer,
      'user-agent': 'Mozilla/5.0 NovelyaIngest/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`NovelBin fetch failed for ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export function parseLatestPage(html: string, currentUrl: string) {
  const root = parse(html);
  const novels: NovelPreview[] = [];

  for (const row of root.querySelectorAll('.list-novel .row')) {
    const titleLink = row.querySelector('h3.novel-title a');

    if (!titleLink) {
      continue;
    }

    const latestChapterTitle = row.querySelector('.chapter-title');
    const latestChapterLink = latestChapterTitle?.closest('a') ?? latestChapterTitle;
    const badges = extractBadges(row);
    const badgeClasses = badges.flatMap((badge) => badge.classes);

    novels.push({
      title: cleanText(titleLink),
      url: absoluteUrl(attr(titleLink, 'href'), currentUrl),
      cover_preview: getImageUrl(row.querySelector('img.cover'), currentUrl),
      author_preview: cleanText(row.querySelector('.author')),
      is_new: badgeClasses.includes('label-new'),
      badges,
      latest_chapter: {
        title: cleanText(latestChapterTitle),
        url: latestChapterLink ? absoluteUrl(attr(latestChapterLink, 'href'), currentUrl) : '',
      },
    });
  }

  return novels;
}

function parseChaptersFromDetail(html: string, novelUrl: string): IncomingChapter[] {
  const root = parse(html);
  const chapters: IncomingChapter[] = [];
  const seen = new Set<string>();

  for (const link of root.querySelectorAll('#list-chapter a[href*="/chapter-"], .list-chapter a[href*="/chapter-"]')) {
    const url = absoluteUrl(attr(link, 'href'), novelUrl);

    if (!url || seen.has(url)) {
      continue;
    }

    seen.add(url);

    chapters.push({
      number: chapters.length + 1,
      chapter_id: '',
      title: attr(link, 'title') || cleanText(link),
      url,
    });
  }

  return chapters;
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function attrFromHtml(attributes: string, name: string) {
  const match = attributes.match(new RegExp(`${name}=(["'])(.*?)\\1`, 'i'));
  return normalizeText(match?.[2]);
}

function parseChaptersFromOptions(html: string, baseUrl: string): IncomingChapter[] {
  const chapters: IncomingChapter[] = [];
  const seen = new Set<string>();

  for (const match of html.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)) {
    const attributes = match[1] ?? '';
    const href = attrFromHtml(attributes, 'value');
    const url = absoluteUrl(href, baseUrl);

    if (!href || seen.has(url)) {
      continue;
    }

    seen.add(url);

    chapters.push({
      number: chapters.length + 1,
      chapter_id: attrFromHtml(attributes, 'chapter-id') || getChapterIdFromUrl(href),
      title: normalizeText(decodeHtmlEntities((match[2] ?? '').replace(/<[^>]*>/g, ' '))),
      url,
    });
  }

  return chapters;
}

function parseDetailPage(html: string, novelUrl: string, preview?: NovelPreview): IncomingNovel {
  const root = parse(html);
  const title = cleanText(first(root, ["h3.title[itemprop='name']", 'h3.title'])) || preview?.title || '';
  const imageMeta = root.querySelector("meta[itemprop='image']");
  const coverImage = first(root, ['.book img', 'img.lazy']);
  const authorMeta = root.querySelector("span[itemprop='author'] meta[itemprop='name']");
  const ratingValue = cleanText(root.querySelector("[itemprop='ratingValue']"));
  const reviews = cleanText(root.querySelector("[itemprop='reviewCount']"));
  const readNowLink = root.querySelector('a.btn-read-now');
  const ratingNode = first(root, ['#rating[data-novel-id]', '[data-novel-id]']);
  const coverFromMeta = attr(imageMeta, 'content');
  const cover = coverFromMeta && !coverFromMeta.startsWith('data:image')
    ? absoluteUrl(coverFromMeta, novelUrl)
    : getImageUrl(coverImage, novelUrl);
  const genres = root
    .querySelectorAll('.info-meta li a[href*="/genre/"]')
    .map((link) => cleanText(link))
    .filter(Boolean);
  const chapters = parseChaptersFromDetail(html, novelUrl);
  const sourceNovelId = attr(ratingNode, 'data-novel-id');

  return {
    title,
    url: novelUrl,
    novel_id: sourceNovelId,
    author: attr(authorMeta, 'content') || extractListItemAuthor(root) || preview?.author_preview,
    genres,
    status: extractListItemStatus(root),
    rating: ratingValue,
    reviews,
    description: cleanText(root.querySelector('#novel-description-content')),
    cover: cover || preview?.cover_preview,
    read_now_url: readNowLink ? absoluteUrl(attr(readNowLink, 'href'), novelUrl) : '',
    latest_chapter: preview?.latest_chapter,
    chapters_count: chapters.length,
    is_new: preview?.is_new ?? false,
    badges: preview?.badges ?? [],
    chapters,
    metadata: {
      source: 'novelbin',
      scrapedFrom: novelUrl,
    },
  };
}

function getChapterIdFromUrl(chapterUrl: string) {
  const cleaned = chapterUrl.split('?')[0]?.replace(/\/+$/g, '') ?? '';
  return cleaned.split('/').pop() ?? '';
}

async function fetchChapterOptions(novelId: string | undefined, currentChapterUrl: string | undefined, baseUrl: string) {
  if (!novelId || !currentChapterUrl) {
    return [];
  }

  const ajaxUrl = new URL('/ajax/chapter-option', baseUrl);
  ajaxUrl.searchParams.set('novelId', novelId);
  ajaxUrl.searchParams.set('currentChapterId', getChapterIdFromUrl(currentChapterUrl));

  try {
    const response = await fetch(ajaxUrl.toString(), {
      headers: {
        accept: 'text/html,*/*;q=0.8',
        referer: currentChapterUrl,
        'user-agent': 'Mozilla/5.0 NovelyaIngest/1.0',
        'x-requested-with': 'XMLHttpRequest',
      },
    });

    if (!response.ok) {
      return [];
    }

    return parseChaptersFromOptions(await response.text(), currentChapterUrl);
  } catch {
    return [];
  }
}

function cleanContentFromHtml(html: string) {
  const root = parse(html);
  const content = first(root, ['#chr-content', '.chr-c']);

  if (!content) {
    return '';
  }

  for (const selector of ['script', 'style', 'iframe', 'ins', '.js-ad-slot', '#frame', 'noscript']) {
    for (const element of content.querySelectorAll(selector)) {
      element.remove();
    }
  }

  const paragraphElements = content.querySelectorAll('p');
  const fallbackElements = paragraphElements.length > 0 ? paragraphElements : content.querySelectorAll('div');
  const badParts = [
    'acceptable.a-ads.com',
    'ERR_BLOCKED_BY_CLIENT',
    'This page has been blocked',
    'Base64-Image-Removed',
    'Report chapter',
    'Comments',
  ];
  const paragraphs = fallbackElements
    .map((element) => cleanText(element))
    .filter((text) => text && !badParts.some((bad) => text.toLowerCase().includes(bad.toLowerCase())));

  return paragraphs.length > 0 ? paragraphs.join('\n\n') : cleanText(content).replace(/\n{3,}/g, '\n\n');
}

async function scrapeChapter(chapter: IncomingChapter, referer: string): Promise<IncomingChapter> {
  const html = await fetchHtml(chapter.url, referer);
  const root = parse(html);
  const title = cleanText(first(root, ['h1', '.chr-title', '.chapter-title'])) || chapter.title;

  return {
    ...chapter,
    title,
    content: cleanContentFromHtml(html),
  };
}

function resolveOptions(env: Env, overrides: NovelBinOptions = {}): Required<NovelBinOptions> {
  const baseUrl = overrides.baseUrl ?? env.NOVELBIN_BASE_URL ?? env.SOURCE_BASE_URL ?? DEFAULT_BASE_URL;

  return {
    baseUrl,
    startUrl: overrides.startUrl ?? env.NOVELBIN_START_URL ?? `${baseUrl.replace(/\/+$/g, '')}/sort/latest`,
    startPage: overrides.startPage ?? 1,
    maxPages: overrides.maxPages ?? numberFromEnv(env.NOVELBIN_MAX_PAGES, 0),
    maxNovels: overrides.maxNovels ?? numberFromEnv(env.NOVELBIN_MAX_NOVELS ?? env.INGEST_MAX_NOVELS, 0),
    maxChaptersPerNovel: overrides.maxChaptersPerNovel ?? numberFromEnv(env.NOVELBIN_MAX_CHAPTERS_PER_NOVEL, 0),
    fetchChapterContent: overrides.fetchChapterContent ?? boolFromEnv(env.NOVELBIN_FETCH_CHAPTER_CONTENT, true),
    requestDelayMs: overrides.requestDelayMs ?? numberFromEnv(env.NOVELBIN_REQUEST_DELAY_MS, 0),
  };
}

function limitItems<T>(items: T[], limit: number) {
  if (limit === 0) return items;
  return items.slice(0, limit);
}

export async function scrapeNovelBin(env: Env, overrides: NovelBinOptions = {}): Promise<IngestPayload> {
  const options = resolveOptions(env, overrides);
  const previews: NovelPreview[] = [];
  const seenPreviewUrls = new Set<string>();

  const firstPage = Math.max(1, options.startPage);

  for (let offset = 0; options.maxPages === 0 || offset < options.maxPages; offset += 1) {
    const page = firstPage + offset;
    const currentUrl = pageUrl(options.startUrl, page);
    const html = await fetchHtml(currentUrl, options.baseUrl);
    const pagePreviews = parseLatestPage(html, currentUrl);
    const newPreviews = pagePreviews.filter((preview) => {
      if (seenPreviewUrls.has(preview.url)) return false;
      seenPreviewUrls.add(preview.url);
      return true;
    });

    if (pagePreviews.length === 0 || newPreviews.length === 0) {
      break;
    }

    previews.push(...newPreviews);
    await sleep(options.requestDelayMs);
  }

  const novels: IncomingNovel[] = [];

  for (const preview of limitItems(previews, options.maxNovels)) {
    const detailHtml = await fetchHtml(preview.url, options.baseUrl);
    const detail = parseDetailPage(detailHtml, preview.url, preview);
    const ajaxChapters = await fetchChapterOptions(detail.novel_id, detail.read_now_url, options.baseUrl);
    const chapterIndex = ajaxChapters.length > 0 ? ajaxChapters : detail.chapters ?? [];
    const selectedChapters = limitItems(chapterIndex, options.maxChaptersPerNovel);
    const chapters: IncomingChapter[] = [];

    for (const chapter of selectedChapters) {
      try {
        chapters.push(options.fetchChapterContent ? await scrapeChapter(chapter, detail.url) : chapter);
      } catch (error) {
        chapters.push({
          ...chapter,
          metadata: {
            error: error instanceof Error ? error.message : String(error),
          },
        } as IncomingChapter);
      }

      await sleep(options.requestDelayMs);
    }

    novels.push({
      ...preview,
      ...detail,
      cover: detail.cover || preview.cover_preview,
      chapters,
      chapters_count: chapterIndex.length,
    });

    await sleep(options.requestDelayMs);
  }

  return {
    source: {
      key: env.SOURCE_KEY || 'novelbin',
      name: env.SOURCE_NAME || 'NovelBin',
      baseUrl: options.baseUrl,
      rightsPolicy: env.SOURCE_RIGHTS_POLICY || 'owned',
    },
    novels,
  };
}

export function novelBinOptionsFromUrl(url: URL): NovelBinOptions {
  return {
    startPage: url.searchParams.has('pageFrom') || url.searchParams.has('startPage')
      ? numberFromEnv(url.searchParams.get('pageFrom') ?? url.searchParams.get('startPage') ?? undefined, 1)
      : undefined,
    maxPages: url.searchParams.has('pages') ? numberFromEnv(url.searchParams.get('pages') ?? undefined, 2) : undefined,
    maxNovels: url.searchParams.has('novels') ? numberFromEnv(url.searchParams.get('novels') ?? undefined, 100) : undefined,
    maxChaptersPerNovel: url.searchParams.has('chapters')
      ? numberFromEnv(url.searchParams.get('chapters') ?? undefined, 10)
      : undefined,
    fetchChapterContent: url.searchParams.has('content')
      ? boolFromEnv(url.searchParams.get('content') ?? undefined, true)
      : undefined,
  };
}

export function novelBinCronOptionsFromEnv(env: Env): NovelBinOptions {
  return {
    maxPages: numberFromEnv(env.NOVELBIN_CRON_MAX_PAGES, 3),
    maxNovels: numberFromEnv(env.NOVELBIN_CRON_MAX_NOVELS, 0),
    maxChaptersPerNovel: numberFromEnv(env.NOVELBIN_CRON_MAX_CHAPTERS_PER_NOVEL, 0),
    fetchChapterContent: boolFromEnv(env.NOVELBIN_CRON_FETCH_CHAPTER_CONTENT, true),
  };
}
