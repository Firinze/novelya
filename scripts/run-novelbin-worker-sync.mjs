import { existsSync, readFileSync } from 'node:fs';

function loadEnv() {
  if (!existsSync('.env')) return;

  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] ??= value;
  }
}

function arg(name, fallback) {
  const prefix = `--${name}=`;
  const value = process.argv.find((item) => item.startsWith(prefix));
  return value ? value.slice(prefix.length) : fallback;
}

function numberArg(name, fallback) {
  const value = Number(arg(name, fallback));
  return Number.isFinite(value) && value > 0 ? value : Number(fallback);
}

loadEnv();

const workerUrl = arg('url', process.env.WORKER_INGEST_URL ?? 'https://novelya-ingest.firinzegbenitodossou.workers.dev/ingest/novelbin');
const token = process.env.INGEST_AUTH_TOKEN;
const startPage = numberArg('start-page', process.env.NOVELBIN_SYNC_START_PAGE ?? '1');
const batchPages = numberArg('batch-pages', process.env.NOVELBIN_SYNC_BATCH_PAGES ?? '1');
const maxBatchesRaw = arg('max-batches', process.env.NOVELBIN_SYNC_MAX_BATCHES ?? '0');
const maxBatches = Number(maxBatchesRaw);
const novels = arg('novels', process.env.NOVELBIN_SYNC_NOVELS ?? '5');
const chapters = arg('chapters', process.env.NOVELBIN_SYNC_CHAPTERS ?? '1');
const content = arg('content', process.env.NOVELBIN_SYNC_CONTENT ?? 'true');

if (!token) {
  throw new Error('INGEST_AUTH_TOKEN is required.');
}

let page = startPage;
let batches = 0;
let totalNovels = 0;
let totalChapters = 0;

while (!Number.isFinite(maxBatches) || maxBatches <= 0 || batches < maxBatches) {
  const url = new URL(workerUrl);
  url.searchParams.set('pageFrom', String(page));
  url.searchParams.set('pages', String(batchPages));
  url.searchParams.set('novels', novels);
  url.searchParams.set('chapters', chapters);
  url.searchParams.set('content', content);

  console.log(`Syncing NovelBin page ${page} (${batchPages} page batch)...`);
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Worker sync failed: ${response.status} ${response.statusText}\n${body}`);
  }

  const payload = JSON.parse(body);
  const result = payload.result ?? {};
  const novelsSeen = Number(result.novelsSeen ?? 0);
  const chaptersSeen = Number(result.chaptersSeen ?? 0);
  const errors = Array.isArray(result.errors) ? result.errors.length : 0;

  console.log(`  novels=${novelsSeen} chapters=${chaptersSeen} errors=${errors}`);

  totalNovels += novelsSeen;
  totalChapters += chaptersSeen;
  batches += 1;

  if (novelsSeen === 0) break;

  page += batchPages;
}

console.log(`DONE batches=${batches} novels=${totalNovels} chapters=${totalChapters}`);
