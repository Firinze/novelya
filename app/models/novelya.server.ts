import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, sql } from 'drizzle-orm';
import { getDb } from '~/lib/db.server';
import { getSessionUserId, loginRedirect } from '~/lib/session.server';
import {
  achievements,
  chapters,
  comments,
  genres,
  libraryItems,
  notifications,
  novelGenres,
  novelStats,
  novelTags,
  novels,
  readingDayStats,
  readingProgress,
  readingSessions,
  reviews,
  tags,
  userAchievements,
  userProfiles,
  userSettings,
  users,
} from '../../database/schema';

type NovelRow = typeof novels.$inferSelect;
type ChapterRow = typeof chapters.$inferSelect;

export type PublicUser = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatar: string;
  banner: string;
  bio: string;
  joinDate: string;
  role: string;
};

export type NovelView = {
  id: string;
  slug: string;
  title: string;
  author: string;
  cover: string;
  genre: string;
  genres: string[];
  tags: string[];
  status: 'Ongoing' | 'Completed' | 'Hiatus';
  chapters: number;
  views: string;
  followers: string;
  rating: number;
  synopsis: string;
  lastUpdate: string;
  isNew: boolean;
  currentChapter?: number;
  progress?: number;
};

export type ChapterView = {
  id: string;
  number: number;
  title: string;
  url: string;
  content: string;
  wordCount: number;
  read: boolean;
  locked: boolean;
  date: string;
};

type NovelQueryOptions = {
  limit?: number;
  offset?: number;
  search?: string;
  status?: 'ongoing' | 'completed' | 'hiatus';
  genreSlug?: string;
  chapterRange?: 'lt100' | '100-500' | '500plus';
  ratingMin?: number;
  year?: number;
  language?: string;
  order?: 'latest' | 'newest' | 'trending' | 'rating' | 'title' | 'chapters';
};

const usernamePrefixes = ['lord', 'shadow', 'novel', 'night', 'void', 'ember', 'azure', 'silver', 'storm', 'myth'];
const usernameNouns = ['wolf', 'reader', 'sage', 'blade', 'rune', 'star', 'crown', 'scribe', 'dream', 'flame'];

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function formatCount(value: number | null | undefined) {
  const amount = value ?? 0;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(amount >= 10_000_000 ? 0 : 1)}M`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(amount >= 10_000 ? 0 : 1)}K`;
  return String(amount);
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

function relativeTime(value: Date | string | null | undefined) {
  if (!value) return 'No update yet';
  const diff = Date.now() - new Date(value).getTime();
  const minute = 60_000;
  const hour = minute * 60;
  const day = hour * 24;
  if (diff < minute) return 'Just now';
  if (diff < hour) return `${Math.max(1, Math.round(diff / minute))}m ago`;
  if (diff < day) return `${Math.round(diff / hour)}h ago`;
  if (diff < day * 30) return `${Math.round(diff / day)}d ago`;
  return formatDate(value);
}

function statusLabel(status: NovelRow['status']): NovelView['status'] {
  if (status === 'completed') return 'Completed';
  if (status === 'hiatus') return 'Hiatus';
  return 'Ongoing';
}

function numberValue(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string | null) {
  if (!storedHash) return false;

  const [scheme, salt, hash] = storedHash.split(':');
  if (scheme !== 'scrypt' || !salt || !hash) return false;

  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, expected.length);

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function publicUser(row: {
  user: typeof users.$inferSelect;
  profile?: typeof userProfiles.$inferSelect | null;
}): PublicUser {
  return {
    id: row.user.id,
    email: row.user.email,
    username: row.user.username,
    displayName: row.profile?.displayName ?? row.user.username,
    avatar: row.profile?.avatarUrl || '/app_icon.png',
    banner: row.profile?.bannerUrl || '/hero-character.jpg',
    bio: row.profile?.bio ?? '',
    joinDate: formatDate(row.user.createdAt),
    role: row.user.role,
  };
}

async function generateUsername() {
  const db = getDb();

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const prefix = usernamePrefixes[randomInt(usernamePrefixes.length)];
    const noun = usernameNouns[randomInt(usernameNouns.length)];
    const suffix = String(randomInt(0, 1000)).padStart(3, '0');
    const username = `${prefix}of${noun}${suffix}`;
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);

    if (existing.length === 0) return username;
  }

  return `reader${randomBytes(5).toString('hex')}`;
}

export async function createUser(input: { email: string; password: string; displayName?: string }) {
  const db = getDb();
  const email = input.email.trim().toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

  if (existing[0]) {
    throw new Error('EMAIL_ALREADY_EXISTS');
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const username = await generateUsername();
    const [user] = await db
      .insert(users)
      .values({
        email,
        username,
        passwordHash: hashPassword(input.password),
        emailVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoNothing()
      .returning();

    if (!user) {
      const duplicateEmail = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (duplicateEmail[0]) throw new Error('EMAIL_ALREADY_EXISTS');
      continue;
    }

    await db
      .insert(userProfiles)
      .values({
        userId: user.id,
        displayName: input.displayName?.trim() || username,
        bio: 'New reader on Novelya.',
        updatedAt: new Date(),
      })
      .onConflictDoNothing();
    await db.insert(userSettings).values({ userId: user.id, updatedAt: new Date() }).onConflictDoNothing();

    return ensureUserHydrated(user.id);
  }

  throw new Error('USERNAME_GENERATION_FAILED');
}

export async function verifyUserCredentials(emailInput: string, password: string) {
  const db = getDb();
  const email = emailInput.trim().toLowerCase();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user || user.status !== 'active' || !verifyPassword(password, user.passwordHash)) return null;

  await db.update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, user.id));

  return ensureUserHydrated(user.id);
}

export async function getOptionalCurrentUser(request: Request) {
  const userId = getSessionUserId(request);
  if (!userId) return null;

  const db = getDb();
  const [user] = await db.select({ id: users.id, status: users.status }).from(users).where(eq(users.id, userId)).limit(1);

  if (!user || user.status !== 'active') return null;

  return ensureUserHydrated(user.id);
}

export async function requireCurrentUser(request: Request): Promise<PublicUser> {
  const user = await getOptionalCurrentUser(request);
  if (!user) {
    loginRedirect(request);
    throw new Error('Unauthorized');
  }
  return user;
}

async function ensureUserHydrated(userId: string) {
  const db = getDb();
  const [row] = await db
    .select({ user: users, profile: userProfiles })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) throw new Error('User not found.');

  if (!row.profile) {
    await db
      .insert(userProfiles)
      .values({
        userId,
        displayName: row.user.username,
        bio: '',
        updatedAt: new Date(),
      })
      .onConflictDoNothing();
  }

  await db
    .insert(userSettings)
    .values({ userId, updatedAt: new Date() })
    .onConflictDoNothing();

  if (!row.profile) return ensureUserHydrated(userId);

  return publicUser(row);
}

async function hydrateStarterLibrary(userId: string) {
  const db = getDb();
  const [{ value }] = await db.select({ value: count() }).from(libraryItems).where(eq(libraryItems.userId, userId));
  if (value > 0) return;

  const firstNovels = await db.select().from(novels).orderBy(desc(novels.lastSeenAt)).limit(4);
  for (const [index, novel] of firstNovels.entries()) {
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.novelId, novel.id))
      .orderBy(asc(chapters.number))
      .limit(1);

    await db
      .insert(libraryItems)
      .values({
        userId,
        novelId: novel.id,
        status: index === 0 ? 'reading' : 'planned',
        currentChapterId: chapter?.id,
        currentChapterNumber: chapter?.number ?? 1,
        progressPercent: index === 0 ? 1 : 0,
        lastReadAt: index === 0 ? new Date() : undefined,
        updatedAt: new Date(),
      })
      .onConflictDoNothing();
  }
}

async function taxonomyForNovels(ids: string[]) {
  const db = getDb();
  if (ids.length === 0) return { genresByNovel: new Map<string, string[]>(), tagsByNovel: new Map<string, string[]>() };

  const genreRows = await db
    .select({ novelId: novelGenres.novelId, name: genres.name })
    .from(novelGenres)
    .innerJoin(genres, eq(novelGenres.genreId, genres.id))
    .where(inArray(novelGenres.novelId, ids));
  const tagRows = await db
    .select({ novelId: novelTags.novelId, name: tags.name })
    .from(novelTags)
    .innerJoin(tags, eq(novelTags.tagId, tags.id))
    .where(inArray(novelTags.novelId, ids));

  const genresByNovel = new Map<string, string[]>();
  const tagsByNovel = new Map<string, string[]>();

  for (const row of genreRows) {
    genresByNovel.set(row.novelId, [...(genresByNovel.get(row.novelId) ?? []), row.name]);
  }

  for (const row of tagRows) {
    tagsByNovel.set(row.novelId, [...(tagsByNovel.get(row.novelId) ?? []), row.name]);
  }

  return { genresByNovel, tagsByNovel };
}

async function mapNovelRows(rows: Array<{ novel: NovelRow; stats?: typeof novelStats.$inferSelect | null }>): Promise<NovelView[]> {
  const { genresByNovel, tagsByNovel } = await taxonomyForNovels(rows.map((row) => row.novel.id));

  return rows.map(({ novel, stats }) => {
    const rowGenres = genresByNovel.get(novel.id) ?? [];
    const rowTags = tagsByNovel.get(novel.id) ?? [];

    return {
      id: novel.id,
      slug: novel.slug,
      title: novel.title,
      author: novel.authorName ?? 'Unknown author',
      cover: novel.coverUrl ?? '',
      genre: rowGenres[0] ?? 'Uncategorized',
      genres: rowGenres,
      tags: rowTags,
      status: statusLabel(novel.status),
      chapters: novel.chaptersCount,
      views: formatCount(stats?.viewsCount),
      followers: formatCount(stats?.followersCount),
      rating: numberValue(stats?.averageRating ?? novel.rating, 0),
      synopsis: novel.description,
      lastUpdate: relativeTime(novel.lastSeenAt),
      isNew: novel.isNew,
    } satisfies NovelView;
  });
}

async function buildNovelConditions(options: NovelQueryOptions) {
  const db = getDb();
  const conditions = [];

  if (options.search) {
    const taxonomyRows = await db
      .select({ novelId: novelGenres.novelId })
      .from(novelGenres)
      .innerJoin(genres, eq(novelGenres.genreId, genres.id))
      .where(ilike(genres.name, `%${options.search}%`));
    const tagNovelRows = await db
      .select({ novelId: novelTags.novelId })
      .from(novelTags)
      .innerJoin(tags, eq(novelTags.tagId, tags.id))
      .where(ilike(tags.name, `%${options.search}%`));
    const taxonomyIds = [...new Set([...taxonomyRows, ...tagNovelRows].map((row) => row.novelId))];

    const searchConditions = [
      ilike(novels.title, `%${options.search}%`),
      ilike(novels.authorName, `%${options.search}%`),
      ilike(novels.description, `%${options.search}%`),
    ];
    if (taxonomyIds.length > 0) searchConditions.push(inArray(novels.id, taxonomyIds));
    conditions.push(or(...searchConditions));
  }

  if (options.status) {
    conditions.push(eq(novels.status, options.status));
  }

  if (options.genreSlug) {
    const genreNovelRows = await db
      .select({ novelId: novelGenres.novelId })
      .from(novelGenres)
      .innerJoin(genres, eq(novelGenres.genreId, genres.id))
      .where(eq(genres.slug, options.genreSlug));

    if (genreNovelRows.length === 0) return null;
    conditions.push(inArray(novels.id, genreNovelRows.map((row) => row.novelId)));
  }

  if (options.chapterRange === 'lt100') {
    conditions.push(sql`${novels.chaptersCount} < 100`);
  } else if (options.chapterRange === '100-500') {
    conditions.push(sql`${novels.chaptersCount} >= 100 and ${novels.chaptersCount} <= 500`);
  } else if (options.chapterRange === '500plus') {
    conditions.push(sql`${novels.chaptersCount} >= 500`);
  }

  if (options.ratingMin !== undefined) {
    conditions.push(sql`coalesce(${novels.rating}, 0) >= ${options.ratingMin}`);
  }

  if (options.year !== undefined) {
    conditions.push(sql`extract(year from ${novels.firstSeenAt}) = ${options.year}`);
  }

  if (options.language) {
    conditions.push(eq(novels.language, options.language));
  }

  return conditions;
}

async function countNovels(options: NovelQueryOptions = {}) {
  const db = getDb();
  const conditions = await buildNovelConditions(options);
  if (!conditions) return 0;

  const [row] = await db
    .select({ value: count() })
    .from(novels)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  return Number(row?.value ?? 0);
}

export async function queryNovels(options: NovelQueryOptions = {}): Promise<NovelView[]> {
  const db = getDb();
  const conditions = await buildNovelConditions(options);
  if (!conditions) return [];

  const orderBy =
    options.order === 'newest'
      ? desc(novels.firstSeenAt)
      : options.order === 'trending'
        ? desc(novelStats.trendingScore)
        : options.order === 'rating'
          ? desc(novelStats.averageRating)
          : options.order === 'chapters'
            ? desc(novels.chaptersCount)
            : options.order === 'title'
              ? asc(novels.title)
              : desc(novels.lastSeenAt);

  const rows = await db
    .select({ novel: novels, stats: novelStats })
    .from(novels)
    .leftJoin(novelStats, eq(novels.id, novelStats.novelId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderBy)
    .limit(options.limit ?? 24)
    .offset(options.offset ?? 0);

  return mapNovelRows(rows);
}

export async function getAppShellData(request: Request) {
  const user = await requireCurrentUser(request);
  return { user, unreadCount: 0 };
}

export async function getHomeData(request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const readingRows = await db
    .select({ item: libraryItems, novel: novels, stats: novelStats })
    .from(libraryItems)
    .innerJoin(novels, eq(libraryItems.novelId, novels.id))
    .leftJoin(novelStats, eq(novels.id, novelStats.novelId))
    .where(and(eq(libraryItems.userId, user.id), eq(libraryItems.status, 'reading')))
    .orderBy(desc(libraryItems.lastReadAt))
    .limit(8);
  const continueReading = (await mapNovelRows(readingRows.map(({ novel, stats }) => ({ novel, stats })))).map((novel, index) => ({
    ...novel,
    currentChapter: readingRows[index]?.item.currentChapterNumber ?? 1,
    progress: readingRows[index]?.item.progressPercent ?? 0,
  }));

  return {
    user,
    continueReading,
    trendingToday: await queryNovels({ order: 'trending', limit: 8 }),
    latestUpdates: await queryNovels({ order: 'latest', limit: 8 }),
    newlyAdded: await queryNovels({ order: 'newest', limit: 8 }),
    completedNovels: await queryNovels({ status: 'completed', order: 'rating', limit: 8 }),
    popularWeek: await queryNovels({ order: 'trending', limit: 8 }),
    recommended: await queryNovels({ order: 'rating', limit: 8 }),
    topFantasy: await queryNovels({ genreSlug: 'fantasy', order: 'rating', limit: 8 }),
    stats: await getUserReadingStats(user.id),
  };
}

export async function getLandingData() {
  const db = getDb();
  const [[totals], [readerTotal], allGenres, trending, latest, newest, completed] = await Promise.all([
    db
      .select({
        novels: count(),
        chapters: sql<number>`coalesce(sum(${novels.chaptersCount}), 0)::int`,
      })
      .from(novels),
    db.select({ value: count() }).from(users),
    getGenres(),
    queryNovels({ order: 'trending', limit: 12 }),
    queryNovels({ order: 'latest', limit: 12 }),
    queryNovels({ order: 'newest', limit: 12 }),
    queryNovels({ status: 'completed', order: 'rating', limit: 12 }),
  ]);

  return {
    genres: allGenres,
    trending,
    latest,
    newest,
    completed,
    stats: {
      novels: Number(totals?.novels ?? 0),
      chapters: Number(totals?.chapters ?? 0),
      readers: Number(readerTotal?.value ?? 0),
      genres: allGenres.length,
    },
  };
}

export async function getExploreData(options: NovelQueryOptions & { page?: number } = {}) {
  const limit = Math.max(1, Math.min(96, options.limit ?? 48));
  const page = Math.max(1, options.page ?? 1);
  const offset = (page - 1) * limit;
  const order = options.order ?? 'newest';
  const queryOptions = { ...options, order, limit, offset };
  const [allGenres, pageNovels, total, trending, latest, newest] = await Promise.all([
    getGenres(),
    queryNovels(queryOptions),
    countNovels(queryOptions),
    queryNovels({ order: 'trending', limit: 12 }),
    queryNovels({ order: 'latest', limit: 12 }),
    queryNovels({ order: 'newest', limit: 12 }),
  ]);

  return {
    genres: allGenres,
    novels: pageNovels,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    filters: {
      search: options.search ?? '',
      genreSlug: options.genreSlug ?? '',
      status: options.status ?? '',
      chapterRange: options.chapterRange ?? '',
      ratingMin: options.ratingMin ?? 0,
      year: options.year ?? 0,
      language: options.language ?? '',
      order,
    },
    trending,
    latest,
    newest,
  };
}

export async function getNovelsPageData(options: {
  search?: string;
  genreSlug?: string;
  status?: 'ongoing' | 'completed' | 'hiatus';
  chapterRange?: 'lt100' | '100-500' | '500plus';
  ratingMin?: number;
  year?: number;
  language?: string;
  order?: 'latest' | 'newest' | 'trending' | 'rating' | 'title' | 'chapters';
  limit?: number;
  page?: number;
}) {
  const limit = Math.max(1, Math.min(96, options.limit ?? 48));
  const page = Math.max(1, options.page ?? 1);
  const offset = (page - 1) * limit;
  const queryOptions = { ...options, limit, offset };
  const [allGenres, pageNovels, total] = await Promise.all([
    getGenres(),
    queryNovels(queryOptions),
    countNovels(queryOptions),
  ]);

  return {
    genres: allGenres,
    novels: pageNovels,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getGenres() {
  const db = getDb();
  const rows = await db
    .select({
      id: genres.id,
      slug: genres.slug,
      name: genres.name,
      count: count(novelGenres.novelId),
    })
    .from(genres)
    .leftJoin(novelGenres, eq(genres.id, novelGenres.genreId))
    .groupBy(genres.id)
    .orderBy(asc(genres.name));

  return rows.map((row) => ({ ...row, count: Number(row.count) }));
}

export async function resolveNovel(identifier: string) {
  const db = getDb();
  const conditions = [eq(novels.slug, identifier), eq(novels.sourceNovelId, identifier)];
  if (isUuid(identifier)) conditions.push(eq(novels.id, identifier));

  const [row] = await db
    .select({ novel: novels, stats: novelStats })
    .from(novels)
    .leftJoin(novelStats, eq(novels.id, novelStats.novelId))
    .where(or(...conditions))
    .limit(1);

  return row;
}

export async function getNovelDetailData(identifier: string, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const resolved = await resolveNovel(identifier);
  if (!resolved) throw new Response('Novel not found', { status: 404 });

  const [novel] = await mapNovelRows([resolved]);
  const chapterRows = await db
    .select()
    .from(chapters)
    .where(eq(chapters.novelId, resolved.novel.id))
    .orderBy(desc(chapters.number))
    .limit(20);
  const [firstChapter] = await db
    .select()
    .from(chapters)
    .where(eq(chapters.novelId, resolved.novel.id))
    .orderBy(asc(chapters.number))
    .limit(1);
  const [libraryItem] = await db
    .select()
    .from(libraryItems)
    .where(and(eq(libraryItems.userId, user.id), eq(libraryItems.novelId, resolved.novel.id)))
    .limit(1);

  const authorWorks = resolved.novel.authorName
    ? (await queryNovels({ search: resolved.novel.authorName, limit: 10 })).filter((n) => n.id !== resolved.novel.id)
    : [];

  return {
    user,
    novel: {
      ...novel,
      inLibrary: Boolean(libraryItem),
      currentChapter: libraryItem?.currentChapterNumber ?? firstChapter?.number ?? 1,
      progress: libraryItem?.progressPercent ?? 0,
    },
    chapters: mapChapterRows(chapterRows),
    related: await queryNovels({ genreSlug: novel.genres[0]?.toLowerCase().replace(/\s+/g, '-') || undefined, order: 'rating', limit: 4 }),
    stats: await getNovelCommunityStats(resolved.novel.id),
    authorWorks,
  };
}

function mapChapterRows(rows: ChapterRow[], readIds = new Set<string>()): ChapterView[] {
  return rows.map((chapter) => ({
    id: chapter.id,
    number: chapter.number,
    title: chapter.title,
    url: chapter.originalUrl,
    content: chapter.content,
    wordCount: chapter.wordCount,
    read: readIds.has(chapter.id),
    locked: false,
    date: formatDate(chapter.publishedAt ?? chapter.createdAt),
  }));
}

export async function getChapterListData(identifier: string, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const resolved = await resolveNovel(identifier);
  if (!resolved) throw new Response('Novel not found', { status: 404 });

  const [novel] = await mapNovelRows([resolved]);
  const chapterRows = await db
    .select()
    .from(chapters)
    .where(eq(chapters.novelId, resolved.novel.id))
    .orderBy(asc(chapters.number));
  const readRows = await db
    .select({ chapterId: readingProgress.chapterId })
    .from(readingProgress)
    .where(and(eq(readingProgress.userId, user.id), eq(readingProgress.novelId, resolved.novel.id), isNotNull(readingProgress.completedAt)));

  return {
    user,
    novel,
    chapters: mapChapterRows(chapterRows, new Set(readRows.map((row) => row.chapterId))),
  };
}

export async function getReaderData(identifier: string, chapterIdentifier: string, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const resolved = await resolveNovel(identifier);
  if (!resolved) throw new Response('Novel not found', { status: 404 });

  const chapterNumber = Number.parseInt(chapterIdentifier, 10);
  const chapterConditions = [eq(chapters.slug, chapterIdentifier), eq(chapters.sourceChapterId, chapterIdentifier)];
  if (isUuid(chapterIdentifier)) chapterConditions.push(eq(chapters.id, chapterIdentifier));
  if (Number.isFinite(chapterNumber)) chapterConditions.push(eq(chapters.number, chapterNumber));

  const [chapter] = await db
    .select()
    .from(chapters)
    .where(and(eq(chapters.novelId, resolved.novel.id), or(...chapterConditions)))
    .limit(1);
  const selectedChapter =
    chapter ??
    (
      await db
        .select()
        .from(chapters)
        .where(eq(chapters.novelId, resolved.novel.id))
        .orderBy(asc(chapters.number))
        .limit(1)
    )[0];

  if (!selectedChapter) throw new Response('Chapter not found', { status: 404 });

  await touchReading(user.id, resolved.novel.id, selectedChapter);

  const [[novel], [previous], [next]] = await Promise.all([
    mapNovelRows([resolved]),
    db
      .select()
      .from(chapters)
      .where(and(eq(chapters.novelId, resolved.novel.id), sql`${chapters.number} < ${selectedChapter.number}`))
      .orderBy(desc(chapters.number))
      .limit(1),
    db
      .select()
      .from(chapters)
      .where(and(eq(chapters.novelId, resolved.novel.id), sql`${chapters.number} > ${selectedChapter.number}`))
      .orderBy(asc(chapters.number))
      .limit(1),
  ]);

  return {
    user,
    novel,
    chapter: mapChapterRows([selectedChapter])[0],
    previous: previous ? mapChapterRows([previous])[0] : null,
    next: next ? mapChapterRows([next])[0] : null,
    unreadCount: 0,
    settings: await getSettings(user.id),
  };
}

export async function recordReadingHeartbeat(identifier: string, chapterIdentifier: string, formData: FormData, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const resolved = await resolveNovel(identifier);
  if (!resolved) throw new Response('Novel not found', { status: 404 });

  const chapterNumber = Number.parseInt(chapterIdentifier, 10);
  const chapterConditions = [eq(chapters.slug, chapterIdentifier), eq(chapters.sourceChapterId, chapterIdentifier)];
  if (isUuid(chapterIdentifier)) chapterConditions.push(eq(chapters.id, chapterIdentifier));
  if (Number.isFinite(chapterNumber)) chapterConditions.push(eq(chapters.number, chapterNumber));

  const [chapter] = await db
    .select()
    .from(chapters)
    .where(and(eq(chapters.novelId, resolved.novel.id), or(...chapterConditions)))
    .limit(1);

  if (!chapter) return;

  const durationSeconds = Math.max(0, Math.min(24 * 60 * 60, Number(formData.get('durationSeconds') ?? 0)));
  const progressPercent = Math.max(0, Math.min(100, Math.round(Number(formData.get('progressPercent') ?? 0))));
  const scrollPosition = Math.max(0, Math.round(Number(formData.get('scrollPosition') ?? 0)));
  const wordsRead = Math.min(chapter.wordCount, Math.round((chapter.wordCount * progressPercent) / 100));
  const completedAt = progressPercent >= 95 ? new Date() : undefined;
  const today = new Date().toISOString().slice(0, 10);
  const [existingProgress] = await db
    .select()
    .from(readingProgress)
    .where(and(eq(readingProgress.userId, user.id), eq(readingProgress.chapterId, chapter.id)))
    .limit(1);
  const firstCompletion = Boolean(completedAt && !existingProgress?.completedAt);

  await db
    .insert(readingProgress)
    .values({
      userId: user.id,
      novelId: resolved.novel.id,
      chapterId: chapter.id,
      progressPercent,
      scrollPosition,
      wordsRead,
      timeSpentSeconds: durationSeconds,
      completedAt,
      lastReadAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [readingProgress.userId, readingProgress.chapterId],
      set: {
        progressPercent: sql`greatest(${readingProgress.progressPercent}, ${progressPercent})`,
        scrollPosition,
        wordsRead: sql`greatest(${readingProgress.wordsRead}, ${wordsRead})`,
        timeSpentSeconds: sql`${readingProgress.timeSpentSeconds} + ${durationSeconds}`,
        completedAt: completedAt ?? existingProgress?.completedAt,
        lastReadAt: new Date(),
        updatedAt: new Date(),
      },
    });

  await db.insert(readingSessions).values({
    userId: user.id,
    novelId: resolved.novel.id,
    chapterId: chapter.id,
    endedAt: new Date(),
    durationSeconds,
    wordsRead,
    metadata: { progressPercent, scrollPosition },
  });

  await db
    .insert(readingDayStats)
    .values({
      userId: user.id,
      day: today,
      chaptersRead: firstCompletion ? 1 : 0,
      wordsRead,
      secondsRead: durationSeconds,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [readingDayStats.userId, readingDayStats.day],
      set: {
        chaptersRead: sql`${readingDayStats.chaptersRead} + ${firstCompletion ? 1 : 0}`,
        wordsRead: sql`${readingDayStats.wordsRead} + ${wordsRead}`,
        secondsRead: sql`${readingDayStats.secondsRead} + ${durationSeconds}`,
        updatedAt: new Date(),
      },
    });

  await db
    .insert(libraryItems)
    .values({
      userId: user.id,
      novelId: resolved.novel.id,
      status: completedAt && chapter.number >= resolved.novel.chaptersCount ? 'completed' : 'reading',
      currentChapterId: chapter.id,
      currentChapterNumber: chapter.number,
      progressPercent,
      completedAt: completedAt && chapter.number >= resolved.novel.chaptersCount ? completedAt : undefined,
      lastReadAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [libraryItems.userId, libraryItems.novelId],
      set: {
        currentChapterId: chapter.id,
        currentChapterNumber: chapter.number,
        progressPercent: sql`greatest(${libraryItems.progressPercent}, ${progressPercent})`,
        lastReadAt: new Date(),
        updatedAt: new Date(),
      },
    });
}

async function touchReading(userId: string, novelId: string, chapter: ChapterRow) {
  const db = getDb();
  const progressPercent = chapter.wordCount > 0 ? 1 : 0;

  await db
    .insert(libraryItems)
    .values({
      userId,
      novelId,
      status: 'reading',
      currentChapterId: chapter.id,
      currentChapterNumber: chapter.number,
      progressPercent,
      lastReadAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [libraryItems.userId, libraryItems.novelId],
      set: {
        status: 'reading',
        currentChapterId: chapter.id,
        currentChapterNumber: chapter.number,
        progressPercent: sql`greatest(${libraryItems.progressPercent}, ${progressPercent})`,
        lastReadAt: new Date(),
        updatedAt: new Date(),
      },
    });

  await db
    .insert(readingProgress)
    .values({
      userId,
      novelId,
      chapterId: chapter.id,
      progressPercent,
      wordsRead: 0,
      lastReadAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [readingProgress.userId, readingProgress.chapterId],
      set: {
        lastReadAt: new Date(),
        updatedAt: new Date(),
      },
    });

  await db.insert(readingSessions).values({
    userId,
    novelId,
    chapterId: chapter.id,
    durationSeconds: 0,
    wordsRead: 0,
  });
}

export async function getLibraryData(request: Request, tab?: string) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const rows = await db
    .select({ item: libraryItems, novel: novels, stats: novelStats })
    .from(libraryItems)
    .innerJoin(novels, eq(libraryItems.novelId, novels.id))
    .leftJoin(novelStats, eq(novels.id, novelStats.novelId))
    .where(eq(libraryItems.userId, user.id))
    .orderBy(desc(libraryItems.updatedAt));
  const mapped = (await mapNovelRows(rows.map(({ novel, stats }) => ({ novel, stats })))).map((novel, index) => ({
    ...novel,
    currentChapter: rows[index]?.item.currentChapterNumber,
    progress: rows[index]?.item.progressPercent,
    libraryStatus: rows[index]?.item.status,
    favorite: rows[index]?.item.favorite,
    date: rows[index]?.item.completedAt ? `Completed on ${formatDate(rows[index]?.item.completedAt)}` : relativeTime(rows[index]?.item.updatedAt),
  }));

  const active = tab ?? 'all';
  const filtered = mapped.filter((item) => {
    if (active === 'reading') return item.libraryStatus === 'reading';
    if (active === 'completed') return item.libraryStatus === 'completed';
    if (active === 'planned') return item.libraryStatus === 'planned';
    if (active === 'dropped') return item.libraryStatus === 'dropped';
    if (active === 'favorites') return item.favorite;
    if (active === 'history') return true;
    return true;
  });

  return {
    user,
    stats: await getUserReadingStats(user.id),
    items: filtered,
    allItems: mapped,
    collections: await getCollections(user.id),
  };
}

async function getCollections(userId: string) {
  const db = getDb();
  const result = await db.execute(sql`
    select c.id, c.name, c.slug, count(ci.novel_id)::int as count
    from collections c
    left join collection_items ci on ci.collection_id = c.id
    where c.user_id = ${userId}
    group by c.id
    order by c.updated_at desc
  `);
  const rows = result.rows as Array<{ id: string; name: string; slug: string; count: number }>;
  return rows.map((row) => ({ id: String(row.id), name: String(row.name), slug: String(row.slug), count: Number(row.count) }));
}

export async function getProfileData(request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const settings = await getSettings(user.id);
  const library = await getLibraryData(request);
  const favoriteGenres = await getFavoriteGenres(user.id);
  const [reviewCount] = await db.select({ value: count() }).from(reviews).where(eq(reviews.userId, user.id));
  const followerResult = await db.execute(sql`select count(*)::int as value from follows where following_id = ${user.id}`);
  const followingResult = await db.execute(sql`select count(*)::int as value from follows where follower_id = ${user.id}`);
  const followerCount = followerResult.rows[0] as { value?: number } | undefined;
  const followingCount = followingResult.rows[0] as { value?: number } | undefined;
  const achievementRows = await db
    .select({ achievement: achievements, earnedAt: userAchievements.earnedAt })
    .from(achievements)
    .leftJoin(userAchievements, and(eq(achievements.id, userAchievements.achievementId), eq(userAchievements.userId, user.id)))
    .orderBy(asc(achievements.createdAt));

  return {
    user,
    settings,
    stats: {
      ...library.stats,
      reviews: Number(reviewCount?.value ?? 0),
      followers: Number(followerCount?.value ?? 0),
      following: Number(followingCount?.value ?? 0),
    },
    currentlyReading: library.allItems.filter((item) => item.libraryStatus === 'reading').slice(0, 4),
    recentlyCompleted: library.allItems.filter((item) => item.libraryStatus === 'completed').slice(0, 4),
    favoriteGenres,
    achievements: achievementRows.map((row) => ({
      id: row.achievement.id,
      title: row.achievement.title,
      description: row.achievement.description,
      earned: Boolean(row.earnedAt),
    })),
  };
}

export async function getUserReadingStats(userId: string) {
  const db = getDb();
  const [total] = await db.select({ value: count() }).from(libraryItems).where(eq(libraryItems.userId, userId));
  const [reading] = await db
    .select({ value: count() })
    .from(libraryItems)
    .where(and(eq(libraryItems.userId, userId), eq(libraryItems.status, 'reading')));
  const [completed] = await db
    .select({ value: count() })
    .from(libraryItems)
    .where(and(eq(libraryItems.userId, userId), eq(libraryItems.status, 'completed')));
  const [favorites] = await db
    .select({ value: count() })
    .from(libraryItems)
    .where(and(eq(libraryItems.userId, userId), eq(libraryItems.favorite, true)));
  const [readChapters] = await db
    .select({ value: count() })
    .from(readingProgress)
    .where(and(eq(readingProgress.userId, userId), isNotNull(readingProgress.completedAt)));
  const timeResult = await db.execute(sql`
    select coalesce(sum(duration_seconds), 0)::int as seconds
    from reading_sessions
    where user_id = ${userId}
  `);
  const streakResult = await db.execute(sql`
    select count(*)::int as days
    from reading_day_stats
    where user_id = ${userId}
      and seconds_read > 0
      and day >= current_date - interval '30 days'
  `);
  const time = timeResult.rows[0] as { seconds?: number } | undefined;
  const streak = streakResult.rows[0] as { days?: number } | undefined;

  // Calculer l'activité de la semaine courante (Lundi à Dimanche)
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Dimanche, 1 = Lundi, ...
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const daysOfWeek: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    daysOfWeek.push(d.toISOString().slice(0, 10));
  }

  const weeklyStatsRows = daysOfWeek.length > 0 
    ? await db
        .select()
        .from(readingDayStats)
        .where(and(eq(readingDayStats.userId, userId), inArray(readingDayStats.day, daysOfWeek)))
    : [];

  const weeklyStatsMap = new Map(weeklyStatsRows.map(row => [row.day, row]));

  const weeklyActivity = daysOfWeek.map((dayStr) => {
    const stats = weeklyStatsMap.get(dayStr);
    const secondsRead = stats?.secondsRead ?? 0;
    const chaptersRead = stats?.chaptersRead ?? 0;
    return {
      dayStr,
      secondsRead,
      chaptersRead,
      read: secondsRead > 0 || chaptersRead > 0
    };
  });

  const seconds = Number(time?.seconds ?? 0);
  return {
    totalNovels: Number(total?.value ?? 0),
    reading: Number(reading?.value ?? 0),
    completed: Number(completed?.value ?? 0),
    favorites: Number(favorites?.value ?? 0),
    chaptersRead: Number(readChapters?.value ?? 0),
    readTimeSeconds: seconds,
    readTimeLabel: seconds >= 3600 ? `${Math.round(seconds / 3600)}h` : `${Math.round(seconds / 60)}m`,
    streakDays: Number(streak?.days ?? 0),
    weeklyActivity,
  };
}

async function getFavoriteGenres(userId: string) {
  const db = getDb();
  const result = await db.execute(sql`
    select g.name, count(*)::int as count
    from library_items li
    join novel_genres ng on ng.novel_id = li.novel_id
    join genres g on g.id = ng.genre_id
    where li.user_id = ${userId}
    group by g.name
    order by count(*) desc, g.name asc
    limit 8
  `);
  const rows = result.rows as Array<{ name: string; count: number }>;

  return rows.map((row) => String(row.name));
}

export async function getNovelCommunityStats(novelId: string) {
  const db = getDb();
  const [reviewCount] = await db.select({ value: count() }).from(reviews).where(eq(reviews.novelId, novelId));
  const [commentCount] = await db.select({ value: count() }).from(comments).where(eq(comments.novelId, novelId));

  return {
    reviews: Number(reviewCount?.value ?? 0),
    comments: Number(commentCount?.value ?? 0),
  };
}

export async function getNotificationsData(request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const rows = await db
    .select({ notification: notifications, novel: novels })
    .from(notifications)
    .leftJoin(novels, eq(notifications.novelId, novels.id))
    .where(eq(notifications.userId, user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

  return {
    user,
    notifications: rows.map(({ notification, novel }) => ({
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      novel: novel?.title ?? '',
      time: relativeTime(notification.createdAt),
      read: Boolean(notification.readAt),
      actionUrl: notification.actionUrl,
    })),
  };
}

export async function markAllNotificationsRead(request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, user.id), sql`${notifications.readAt} is null`));
}

export async function getSettings(userId: string) {
  const db = getDb();
  const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);

  return settings;
}

export async function updateProfile(formData: FormData, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const displayName = String(formData.get('displayName') ?? '').trim();
  const bio = String(formData.get('bio') ?? '').trim();
  const avatarUrl = String(formData.get('avatarUrl') ?? '').trim();
  const bannerUrl = String(formData.get('bannerUrl') ?? '').trim();
  const location = String(formData.get('location') ?? '').trim();
  const website = String(formData.get('website') ?? '').trim();

  await db
    .update(userProfiles)
    .set({
      displayName: displayName || user.displayName,
      bio,
      avatarUrl: avatarUrl || user.avatar,
      bannerUrl: bannerUrl || user.banner,
      location: location || null,
      website: website || null,
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, user.id));
}

export async function updateSettings(formData: FormData, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const bool = (name: string) => formData.get(name) === 'on';
  const number = (name: string, fallback: number, min: number, max: number) => {
    const parsed = Number(formData.get(name));
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(min, Math.min(max, parsed));
  };

  await db
    .update(userSettings)
    .set({
      notificationsEnabled: bool('notificationsEnabled'),
      chapterAlertsEnabled: bool('chapterAlertsEnabled'),
      emailNotificationsEnabled: bool('emailNotificationsEnabled'),
      pushNotificationsEnabled: bool('pushNotificationsEnabled'),
      offlineReadingEnabled: bool('offlineReadingEnabled'),
      theme: String(formData.get('theme') || 'system'),
      accentColor: String(formData.get('accentColor') || '#7C4DFF'),
      readerFontFamily: String(formData.get('readerFontFamily') || 'Merriweather'),
      readerFontSize: number('readerFontSize', 20, 14, 32),
      readerLineHeight: String(number('readerLineHeight', 1.7, 1.2, 2.6).toFixed(2)),
      readerWidth: number('readerWidth', 760, 480, 1040),
      readerTheme: String(formData.get('readerTheme') || 'night'),
      defaultReadingMode: String(formData.get('defaultReadingMode') || 'scroll'),
      focusMode: bool('focusMode'),
      autoScroll: bool('autoScroll'),
      highlightQuotes: bool('highlightQuotes'),
      updatedAt: new Date(),
    })
    .where(eq(userSettings.userId, user.id));
}

export async function setLibraryState(input: { novelId: string; status?: 'reading' | 'completed' | 'planned' | 'dropped'; favorite?: boolean }, request: Request) {
  const user = await requireCurrentUser(request);
  const db = getDb();
  const set: Partial<typeof libraryItems.$inferInsert> = { updatedAt: new Date() };

  if (input.status) set.status = input.status;
  if (input.favorite !== undefined) set.favorite = input.favorite;

  await db
    .insert(libraryItems)
    .values({
      userId: user.id,
      novelId: input.novelId,
      status: input.status ?? 'reading',
      favorite: input.favorite ?? false,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [libraryItems.userId, libraryItems.novelId],
      set,
    });
}
