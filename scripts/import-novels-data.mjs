import fs from 'node:fs/promises';
import path from 'node:path';

const inputDir = process.argv[2] ?? 'novels_data';
const workerUrl = process.env.WORKER_INGEST_URL;
const token = process.env.INGEST_AUTH_TOKEN;

if (!workerUrl) {
  throw new Error('WORKER_INGEST_URL is required, for example http://127.0.0.1:8787/ingest');
}

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function normalizeChapter(chapter, index) {
  return {
    number: chapter.number ?? index + 1,
    sourceChapterId: chapter.sourceChapterId ?? chapter.chapter_id,
    title: chapter.title,
    url: chapter.url,
    content: chapter.content ?? '',
    isLocked: false,
  };
}

async function buildPayload() {
  const indexPath = path.join(inputDir, 'novels_index.json');
  const index = await readJson(indexPath, []);

  const novels = await Promise.all(
    index.map(async (item) => {
      const folder = item.folder ?? path.join(inputDir, item.slug);
      const metadata = await readJson(path.join(folder, 'metadata.json'), {});
      const chapters = await readJson(path.join(folder, 'chapters', 'chapters_index.json'), []);

      return {
        title: metadata.title ?? item.title,
        slug: metadata.slug ?? item.slug,
        url: metadata.url ?? item.url,
        sourceNovelId: metadata.novel_id ?? item.novel_id,
        author: metadata.author ?? item.author,
        genres: metadata.genres ?? item.genres ?? [],
        tags: metadata.tags ?? [],
        status: metadata.status ?? item.status,
        rating: metadata.rating,
        reviews: metadata.reviews,
        description: metadata.description,
        coverUrl: metadata.cover_url ?? item.cover_url,
        readNowUrl: metadata.read_now_url,
        latest_chapter: metadata.latest_chapter,
        chaptersCount: metadata.chapters_count ?? item.chapters_count,
        isNew: metadata.is_new ?? item.is_new,
        badges: metadata.badges ?? item.badges ?? [],
        chapters: chapters.map(normalizeChapter),
      };
    }),
  );

  return {
    source: {
      key: process.env.SOURCE_KEY ?? 'local-authorized-import',
      name: process.env.SOURCE_NAME ?? 'Local Authorized Import',
      baseUrl: process.env.SOURCE_BASE_URL ?? 'https://authorized-source.local',
      rightsPolicy: process.env.SOURCE_RIGHTS_POLICY ?? 'licensed_or_owned',
    },
    novels,
  };
}

const payload = await buildPayload();

const response = await fetch(workerUrl, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(payload),
});

const body = await response.text();

if (!response.ok) {
  throw new Error(`Import failed: ${response.status} ${response.statusText}\n${body}`);
}

console.log(body);
