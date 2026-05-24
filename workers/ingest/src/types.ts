export type SourcePayload = {
  key?: string;
  name?: string;
  baseUrl?: string;
  rightsPolicy?: string;
};

export type IncomingChapter = {
  number?: number;
  chapter_id?: string;
  sourceChapterId?: string;
  title: string;
  url: string;
  content?: string;
  contentHtml?: string;
  publishedAt?: string;
  isLocked?: boolean;
  metadata?: Record<string, unknown>;
};

export type IncomingNovel = {
  title: string;
  slug?: string;
  url: string;
  novel_id?: string;
  sourceNovelId?: string;
  author?: string;
  genres?: string[];
  tags?: string[];
  status?: string;
  rating?: string | number;
  reviews?: string | number;
  description?: string;
  cover?: string;
  cover_url?: string;
  coverUrl?: string;
  read_now_url?: string;
  readNowUrl?: string;
  latest_chapter?: unknown;
  chapters_count?: number;
  chaptersCount?: number;
  is_new?: boolean;
  isNew?: boolean;
  badges?: Array<Record<string, unknown>>;
  chapters?: IncomingChapter[];
  metadata?: Record<string, unknown>;
};

export type IngestPayload = {
  source?: SourcePayload;
  novels: IncomingNovel[];
};

export type NormalizedChapter = {
  number: number;
  sourceChapterId?: string;
  title: string;
  url: string;
  slug: string;
  content: string;
  contentHash?: string;
  wordCount: number;
  isLocked: boolean;
  publishedAt?: Date;
};

export type NormalizedNovel = {
  title: string;
  slug: string;
  normalizedTitle: string;
  url: string;
  sourceNovelId?: string;
  author?: string;
  genres: string[];
  tags: string[];
  status: 'ongoing' | 'completed' | 'hiatus' | 'unknown';
  rating?: string;
  ratingText?: string;
  reviewsCount?: number;
  description: string;
  coverUrl?: string;
  readNowUrl?: string;
  chaptersCount: number;
  isNew: boolean;
  badges: Array<Record<string, unknown>>;
  chapters: NormalizedChapter[];
  metadata: Record<string, unknown>;
};

export type IngestResult = {
  sourceId: string;
  runId: string;
  novelsSeen: number;
  chaptersSeen: number;
  errors: Array<Record<string, unknown>>;
};

export type Env = {
  DATABASE_URL: string;
  CONTENT_BUCKET?: R2Bucket;
  ASSET_BUCKET_NAME?: string;
  SOURCE_KIND?: string;
  SOURCE_FEED_URL?: string;
  SOURCE_KEY?: string;
  SOURCE_NAME?: string;
  SOURCE_BASE_URL?: string;
  SOURCE_RIGHTS_POLICY?: string;
  INGEST_AUTH_TOKEN?: string;
  INGEST_MAX_NOVELS?: string;
  STORE_CHAPTER_TEXT_IN_R2?: string;
  NOVELBIN_START_URL?: string;
  NOVELBIN_BASE_URL?: string;
  NOVELBIN_MAX_PAGES?: string;
  NOVELBIN_MAX_NOVELS?: string;
  NOVELBIN_MAX_CHAPTERS_PER_NOVEL?: string;
  NOVELBIN_CRON_MAX_PAGES?: string;
  NOVELBIN_CRON_MAX_NOVELS?: string;
  NOVELBIN_CRON_MAX_CHAPTERS_PER_NOVEL?: string;
  NOVELBIN_FETCH_CHAPTER_CONTENT?: string;
  NOVELBIN_CRON_FETCH_CHAPTER_CONTENT?: string;
  NOVELBIN_REQUEST_DELAY_MS?: string;
};

export interface R2Bucket {
  put(key: string, value: ArrayBuffer | string, options?: R2PutOptions): Promise<R2Object>;
}

export type R2PutOptions = {
  httpMetadata?: {
    contentType?: string;
  };
  customMetadata?: Record<string, string>;
};

export type R2Object = {
  key: string;
  size: number;
  etag: string;
};

export type ScheduledControllerLike = {
  scheduledTime: number;
  cron: string;
};

export type ExecutionContextLike = {
  waitUntil(promise: Promise<unknown>): void;
};
