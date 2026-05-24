import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const novelStatus = pgEnum('novel_status', ['ongoing', 'completed', 'hiatus', 'unknown']);
export const libraryStatus = pgEnum('library_status', ['reading', 'completed', 'planned', 'dropped']);
export const visibilityStatus = pgEnum('visibility_status', ['public', 'followers', 'private']);

export const sources = pgTable(
  'sources',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    key: text('key').notNull(),
    name: text('name').notNull(),
    baseUrl: text('base_url').notNull(),
    kind: text('kind').notNull().default('json_feed'),
    rightsPolicy: text('rights_policy').notNull().default('licensed_or_owned'),
    enabled: boolean('enabled').notNull().default(true),
    config: jsonb('config').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    keyUnique: uniqueIndex('sources_key_unique').on(table.key),
  }),
);

export const assets = pgTable(
  'assets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sourceId: uuid('source_id').references(() => sources.id, { onDelete: 'set null' }),
    bucket: text('bucket').notNull().default('novelya-assets'),
    objectKey: text('object_key').notNull(),
    originalUrl: text('original_url'),
    contentType: text('content_type'),
    byteSize: integer('byte_size'),
    checksum: varchar('checksum', { length: 64 }),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    objectKeyUnique: uniqueIndex('assets_object_key_unique').on(table.objectKey),
    originalUrlIdx: index('assets_original_url_idx').on(table.originalUrl),
  }),
);

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    username: text('username').notNull(),
    passwordHash: text('password_hash'),
    role: text('role').notNull().default('reader'),
    status: text('status').notNull().default('active'),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    emailUnique: uniqueIndex('users_email_unique').on(table.email),
    usernameUnique: uniqueIndex('users_username_unique').on(table.username),
    statusIdx: index('users_status_idx').on(table.status),
  }),
);

export const userProfiles = pgTable('user_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  displayName: text('display_name').notNull(),
  bio: text('bio').notNull().default(''),
  avatarAssetId: uuid('avatar_asset_id').references(() => assets.id, { onDelete: 'set null' }),
  avatarUrl: text('avatar_url'),
  bannerAssetId: uuid('banner_asset_id').references(() => assets.id, { onDelete: 'set null' }),
  bannerUrl: text('banner_url'),
  gender: text('gender'),
  location: text('location'),
  language: varchar('language', { length: 16 }).notNull().default('en'),
  website: text('website'),
  socialLinks: jsonb('social_links').$type<Record<string, string>>().notNull().default({}),
  visibility: visibilityStatus('visibility').notNull().default('public'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const userSettings = pgTable('user_settings', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  theme: text('theme').notNull().default('system'),
  accentColor: text('accent_color').notNull().default('#7C4DFF'),
  readerFontFamily: text('reader_font_family').notNull().default('Merriweather'),
  readerFontSize: integer('reader_font_size').notNull().default(20),
  readerLineHeight: numeric('reader_line_height', { precision: 3, scale: 2 }).notNull().default('1.70'),
  readerWidth: integer('reader_width').notNull().default(760),
  readerTheme: text('reader_theme').notNull().default('night'),
  defaultReadingMode: text('default_reading_mode').notNull().default('scroll'),
  focusMode: boolean('focus_mode').notNull().default(false),
  autoScroll: boolean('auto_scroll').notNull().default(false),
  highlightQuotes: boolean('highlight_quotes').notNull().default(true),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
  chapterAlertsEnabled: boolean('chapter_alerts_enabled').notNull().default(true),
  emailNotificationsEnabled: boolean('email_notifications_enabled').notNull().default(true),
  pushNotificationsEnabled: boolean('push_notifications_enabled').notNull().default(false),
  marketingEmailsEnabled: boolean('marketing_emails_enabled').notNull().default(false),
  offlineReadingEnabled: boolean('offline_reading_enabled').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const novels = pgTable(
  'novels',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sourceId: uuid('source_id')
      .notNull()
      .references(() => sources.id, { onDelete: 'restrict' }),
    sourceNovelId: text('source_novel_id'),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    normalizedTitle: text('normalized_title').notNull(),
    originalUrl: text('original_url').notNull(),
    authorName: text('author_name'),
    description: text('description').notNull().default(''),
    status: novelStatus('status').notNull().default('unknown'),
    language: varchar('language', { length: 16 }).notNull().default('en'),
    rating: numeric('rating', { precision: 4, scale: 2 }),
    ratingText: text('rating_text'),
    reviewsCount: integer('reviews_count'),
    chaptersCount: integer('chapters_count').notNull().default(0),
    coverAssetId: uuid('cover_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    coverUrl: text('cover_url'),
    readNowUrl: text('read_now_url'),
    isNew: boolean('is_new').notNull().default(false),
    badges: jsonb('badges').$type<Array<Record<string, unknown>>>().notNull().default([]),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    firstSeenAt: timestamp('first_seen_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugUnique: uniqueIndex('novels_slug_unique').on(table.slug),
    sourceUrlUnique: uniqueIndex('novels_source_url_unique').on(table.sourceId, table.originalUrl),
    sourceNovelIdUnique: uniqueIndex('novels_source_novel_id_unique')
      .on(table.sourceId, table.sourceNovelId)
      .where(sql`${table.sourceNovelId} is not null`),
    statusIdx: index('novels_status_idx').on(table.status),
    titleIdx: index('novels_normalized_title_idx').on(table.normalizedTitle),
  }),
);

export const genres = pgTable(
  'genres',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugUnique: uniqueIndex('genres_slug_unique').on(table.slug),
  }),
);

export const tags = pgTable(
  'tags',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugUnique: uniqueIndex('tags_slug_unique').on(table.slug),
  }),
);

export const novelGenres = pgTable(
  'novel_genres',
  {
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    genreId: uuid('genre_id')
      .notNull()
      .references(() => genres.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.novelId, table.genreId] }),
  }),
);

export const novelTags = pgTable(
  'novel_tags',
  {
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.novelId, table.tagId] }),
  }),
);

export const chapters = pgTable(
  'chapters',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    sourceChapterId: text('source_chapter_id'),
    number: integer('number').notNull(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    originalUrl: text('original_url').notNull(),
    content: text('content').notNull().default(''),
    contentHash: varchar('content_hash', { length: 64 }),
    wordCount: integer('word_count').notNull().default(0),
    contentAssetId: uuid('content_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    isLocked: boolean('is_locked').notNull().default(false),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    scrapedAt: timestamp('scraped_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    novelNumberUnique: uniqueIndex('chapters_novel_number_unique').on(table.novelId, table.number),
    novelUrlUnique: uniqueIndex('chapters_novel_url_unique').on(table.novelId, table.originalUrl),
    novelSourceChapterIdUnique: uniqueIndex('chapters_novel_source_chapter_id_unique')
      .on(table.novelId, table.sourceChapterId)
      .where(sql`${table.sourceChapterId} is not null`),
    contentHashIdx: index('chapters_content_hash_idx').on(table.contentHash),
  }),
);

export const scrapeRuns = pgTable(
  'scrape_runs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sourceId: uuid('source_id').references(() => sources.id, { onDelete: 'set null' }),
    trigger: text('trigger').notNull(),
    status: text('status').notNull().default('running'),
    pagesSeen: integer('pages_seen').notNull().default(0),
    novelsSeen: integer('novels_seen').notNull().default(0),
    chaptersSeen: integer('chapters_seen').notNull().default(0),
    errors: jsonb('errors').$type<Array<Record<string, unknown>>>().notNull().default([]),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
  },
  (table) => ({
    sourceStartedIdx: index('scrape_runs_source_started_idx').on(table.sourceId, table.startedAt),
  }),
);

export const novelStats = pgTable('novel_stats', {
  novelId: uuid('novel_id')
    .primaryKey()
    .references(() => novels.id, { onDelete: 'cascade' }),
  viewsCount: integer('views_count').notNull().default(0),
  followersCount: integer('followers_count').notNull().default(0),
  favoritesCount: integer('favorites_count').notNull().default(0),
  ratingsCount: integer('ratings_count').notNull().default(0),
  averageRating: numeric('average_rating', { precision: 4, scale: 2 }),
  weeklyViewsCount: integer('weekly_views_count').notNull().default(0),
  trendingScore: numeric('trending_score', { precision: 12, scale: 4 }).notNull().default('0'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const libraryItems = pgTable(
  'library_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    status: libraryStatus('status').notNull().default('reading'),
    favorite: boolean('favorite').notNull().default(false),
    notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
    currentChapterId: uuid('current_chapter_id').references(() => chapters.id, { onDelete: 'set null' }),
    currentChapterNumber: integer('current_chapter_number').notNull().default(1),
    progressPercent: integer('progress_percent').notNull().default(0),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    lastReadAt: timestamp('last_read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userNovelUnique: uniqueIndex('library_items_user_novel_unique').on(table.userId, table.novelId),
    userStatusIdx: index('library_items_user_status_idx').on(table.userId, table.status),
    userFavoriteIdx: index('library_items_user_favorite_idx').on(table.userId, table.favorite),
    lastReadIdx: index('library_items_last_read_idx').on(table.userId, table.lastReadAt),
  }),
);

export const readingProgress = pgTable(
  'reading_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    chapterId: uuid('chapter_id')
      .notNull()
      .references(() => chapters.id, { onDelete: 'cascade' }),
    progressPercent: integer('progress_percent').notNull().default(0),
    scrollPosition: integer('scroll_position').notNull().default(0),
    wordsRead: integer('words_read').notNull().default(0),
    timeSpentSeconds: integer('time_spent_seconds').notNull().default(0),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    lastReadAt: timestamp('last_read_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userChapterUnique: uniqueIndex('reading_progress_user_chapter_unique').on(table.userId, table.chapterId),
    userNovelIdx: index('reading_progress_user_novel_idx').on(table.userId, table.novelId),
    lastReadIdx: index('reading_progress_last_read_idx').on(table.userId, table.lastReadAt),
  }),
);

export const readingSessions = pgTable(
  'reading_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    chapterId: uuid('chapter_id')
      .notNull()
      .references(() => chapters.id, { onDelete: 'cascade' }),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    durationSeconds: integer('duration_seconds').notNull().default(0),
    wordsRead: integer('words_read').notNull().default(0),
    source: text('source').notNull().default('reader'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
  },
  (table) => ({
    userStartedIdx: index('reading_sessions_user_started_idx').on(table.userId, table.startedAt),
    chapterIdx: index('reading_sessions_chapter_idx').on(table.chapterId),
  }),
);

export const readingDayStats = pgTable(
  'reading_day_stats',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    day: date('day').notNull(),
    chaptersRead: integer('chapters_read').notNull().default(0),
    wordsRead: integer('words_read').notNull().default(0),
    secondsRead: integer('seconds_read').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.day] }),
  }),
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    novelId: uuid('novel_id').references(() => novels.id, { onDelete: 'set null' }),
    chapterId: uuid('chapter_id').references(() => chapters.id, { onDelete: 'set null' }),
    actionUrl: text('action_url'),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
  },
  (table) => ({
    userCreatedIdx: index('notifications_user_created_idx').on(table.userId, table.createdAt),
    unreadIdx: index('notifications_unread_idx').on(table.userId, table.readAt),
  }),
);

export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    title: text('title'),
    body: text('body').notNull().default(''),
    likesCount: integer('likes_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userNovelUnique: uniqueIndex('reviews_user_novel_unique').on(table.userId, table.novelId),
    novelIdx: index('reviews_novel_idx').on(table.novelId),
  }),
);

export const comments = pgTable(
  'comments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id').references(() => novels.id, { onDelete: 'cascade' }),
    chapterId: uuid('chapter_id').references(() => chapters.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id'),
    body: text('body').notNull(),
    spoiler: boolean('spoiler').notNull().default(false),
    hidden: boolean('hidden').notNull().default(false),
    likesCount: integer('likes_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    novelIdx: index('comments_novel_idx').on(table.novelId, table.createdAt),
    chapterIdx: index('comments_chapter_idx').on(table.chapterId, table.createdAt),
  }),
);

export const collections = pgTable(
  'collections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    visibility: visibilityStatus('visibility').notNull().default('private'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userSlugUnique: uniqueIndex('collections_user_slug_unique').on(table.userId, table.slug),
  }),
);

export const collectionItems = pgTable(
  'collection_items',
  {
    collectionId: uuid('collection_id')
      .notNull()
      .references(() => collections.id, { onDelete: 'cascade' }),
    novelId: uuid('novel_id')
      .notNull()
      .references(() => novels.id, { onDelete: 'cascade' }),
    addedAt: timestamp('added_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.collectionId, table.novelId] }),
  }),
);

export const follows = pgTable(
  'follows',
  {
    followerId: uuid('follower_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    followingId: uuid('following_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.followerId, table.followingId] }),
  }),
);

export const achievements = pgTable(
  'achievements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    key: text('key').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    keyUnique: uniqueIndex('achievements_key_unique').on(table.key),
  }),
);

export const userAchievements = pgTable(
  'user_achievements',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    achievementId: uuid('achievement_id')
      .notNull()
      .references(() => achievements.id, { onDelete: 'cascade' }),
    earnedAt: timestamp('earned_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.achievementId] }),
  }),
);

export const novelsRelations = relations(novels, ({ many, one }) => ({
  source: one(sources, { fields: [novels.sourceId], references: [sources.id] }),
  coverAsset: one(assets, { fields: [novels.coverAssetId], references: [assets.id] }),
  stats: one(novelStats, { fields: [novels.id], references: [novelStats.novelId] }),
  chapters: many(chapters),
  genres: many(novelGenres),
  tags: many(novelTags),
  libraryItems: many(libraryItems),
  reviews: many(reviews),
  comments: many(comments),
}));

export const chaptersRelations = relations(chapters, ({ one }) => ({
  novel: one(novels, { fields: [chapters.novelId], references: [novels.id] }),
  contentAsset: one(assets, { fields: [chapters.contentAssetId], references: [assets.id] }),
}));

export const genresRelations = relations(genres, ({ many }) => ({
  novels: many(novelGenres),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  novels: many(novelTags),
}));

export const usersRelations = relations(users, ({ many, one }) => ({
  profile: one(userProfiles, { fields: [users.id], references: [userProfiles.userId] }),
  settings: one(userSettings, { fields: [users.id], references: [userSettings.userId] }),
  libraryItems: many(libraryItems),
  readingProgress: many(readingProgress),
  readingSessions: many(readingSessions),
  notifications: many(notifications),
  reviews: many(reviews),
  comments: many(comments),
  collections: many(collections),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, { fields: [userProfiles.userId], references: [users.id] }),
  avatarAsset: one(assets, { fields: [userProfiles.avatarAssetId], references: [assets.id] }),
  bannerAsset: one(assets, { fields: [userProfiles.bannerAssetId], references: [assets.id] }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, { fields: [userSettings.userId], references: [users.id] }),
}));

export const novelStatsRelations = relations(novelStats, ({ one }) => ({
  novel: one(novels, { fields: [novelStats.novelId], references: [novels.id] }),
}));

export const libraryItemsRelations = relations(libraryItems, ({ one }) => ({
  user: one(users, { fields: [libraryItems.userId], references: [users.id] }),
  novel: one(novels, { fields: [libraryItems.novelId], references: [novels.id] }),
  currentChapter: one(chapters, { fields: [libraryItems.currentChapterId], references: [chapters.id] }),
}));

export const readingProgressRelations = relations(readingProgress, ({ one }) => ({
  user: one(users, { fields: [readingProgress.userId], references: [users.id] }),
  novel: one(novels, { fields: [readingProgress.novelId], references: [novels.id] }),
  chapter: one(chapters, { fields: [readingProgress.chapterId], references: [chapters.id] }),
}));

export const readingSessionsRelations = relations(readingSessions, ({ one }) => ({
  user: one(users, { fields: [readingSessions.userId], references: [users.id] }),
  novel: one(novels, { fields: [readingSessions.novelId], references: [novels.id] }),
  chapter: one(chapters, { fields: [readingSessions.chapterId], references: [chapters.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
  novel: one(novels, { fields: [notifications.novelId], references: [novels.id] }),
  chapter: one(chapters, { fields: [notifications.chapterId], references: [chapters.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
  novel: one(novels, { fields: [reviews.novelId], references: [novels.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  novel: one(novels, { fields: [comments.novelId], references: [novels.id] }),
  chapter: one(chapters, { fields: [comments.chapterId], references: [chapters.id] }),
}));

export const collectionsRelations = relations(collections, ({ many, one }) => ({
  user: one(users, { fields: [collections.userId], references: [users.id] }),
  items: many(collectionItems),
}));

export const collectionItemsRelations = relations(collectionItems, ({ one }) => ({
  collection: one(collections, { fields: [collectionItems.collectionId], references: [collections.id] }),
  novel: one(novels, { fields: [collectionItems.novelId], references: [novels.id] }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  users: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] }),
}));
