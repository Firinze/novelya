DO $$ BEGIN
  CREATE TYPE library_status AS ENUM ('reading', 'completed', 'planned', 'dropped');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE visibility_status AS ENUM ('public', 'followers', 'private');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  username text NOT NULL,
  password_hash text,
  role text NOT NULL DEFAULT 'reader',
  status text NOT NULL DEFAULT 'active',
  email_verified_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users (username);
CREATE INDEX IF NOT EXISTS users_status_idx ON users (status);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  bio text NOT NULL DEFAULT '',
  avatar_asset_id uuid REFERENCES assets(id) ON DELETE SET NULL,
  avatar_url text,
  banner_asset_id uuid REFERENCES assets(id) ON DELETE SET NULL,
  banner_url text,
  gender text,
  location text,
  language varchar(16) NOT NULL DEFAULT 'en',
  website text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  visibility visibility_status NOT NULL DEFAULT 'public',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'system',
  accent_color text NOT NULL DEFAULT '#7C4DFF',
  reader_font_family text NOT NULL DEFAULT 'Merriweather',
  reader_font_size integer NOT NULL DEFAULT 20,
  reader_line_height numeric(3, 2) NOT NULL DEFAULT 1.70,
  reader_width integer NOT NULL DEFAULT 760,
  default_reading_mode text NOT NULL DEFAULT 'scroll',
  focus_mode boolean NOT NULL DEFAULT false,
  auto_scroll boolean NOT NULL DEFAULT false,
  highlight_quotes boolean NOT NULL DEFAULT true,
  notifications_enabled boolean NOT NULL DEFAULT true,
  chapter_alerts_enabled boolean NOT NULL DEFAULT true,
  email_notifications_enabled boolean NOT NULL DEFAULT true,
  push_notifications_enabled boolean NOT NULL DEFAULT false,
  marketing_emails_enabled boolean NOT NULL DEFAULT false,
  offline_reading_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS novel_stats (
  novel_id uuid PRIMARY KEY REFERENCES novels(id) ON DELETE CASCADE,
  views_count integer NOT NULL DEFAULT 0,
  followers_count integer NOT NULL DEFAULT 0,
  favorites_count integer NOT NULL DEFAULT 0,
  ratings_count integer NOT NULL DEFAULT 0,
  average_rating numeric(4, 2),
  weekly_views_count integer NOT NULL DEFAULT 0,
  trending_score numeric(12, 4) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS library_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  status library_status NOT NULL DEFAULT 'reading',
  favorite boolean NOT NULL DEFAULT false,
  notifications_enabled boolean NOT NULL DEFAULT true,
  current_chapter_id uuid REFERENCES chapters(id) ON DELETE SET NULL,
  current_chapter_number integer NOT NULL DEFAULT 1,
  progress_percent integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  last_read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS library_items_user_novel_unique ON library_items (user_id, novel_id);
CREATE INDEX IF NOT EXISTS library_items_user_status_idx ON library_items (user_id, status);
CREATE INDEX IF NOT EXISTS library_items_user_favorite_idx ON library_items (user_id, favorite);
CREATE INDEX IF NOT EXISTS library_items_last_read_idx ON library_items (user_id, last_read_at);

CREATE TABLE IF NOT EXISTS reading_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  progress_percent integer NOT NULL DEFAULT 0,
  scroll_position integer NOT NULL DEFAULT 0,
  words_read integer NOT NULL DEFAULT 0,
  time_spent_seconds integer NOT NULL DEFAULT 0,
  completed_at timestamptz,
  last_read_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS reading_progress_user_chapter_unique ON reading_progress (user_id, chapter_id);
CREATE INDEX IF NOT EXISTS reading_progress_user_novel_idx ON reading_progress (user_id, novel_id);
CREATE INDEX IF NOT EXISTS reading_progress_last_read_idx ON reading_progress (user_id, last_read_at);

CREATE TABLE IF NOT EXISTS reading_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer NOT NULL DEFAULT 0,
  words_read integer NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'reader',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS reading_sessions_user_started_idx ON reading_sessions (user_id, started_at);
CREATE INDEX IF NOT EXISTS reading_sessions_chapter_idx ON reading_sessions (chapter_id);

CREATE TABLE IF NOT EXISTS reading_day_stats (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day date NOT NULL,
  chapters_read integer NOT NULL DEFAULT 0,
  words_read integer NOT NULL DEFAULT 0,
  seconds_read integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  novel_id uuid REFERENCES novels(id) ON DELETE SET NULL,
  chapter_id uuid REFERENCES chapters(id) ON DELETE SET NULL,
  action_url text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS notifications_user_created_idx ON notifications (user_id, created_at);
CREATE INDEX IF NOT EXISTS notifications_unread_idx ON notifications (user_id, read_at);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  rating integer NOT NULL,
  title text,
  body text NOT NULL DEFAULT '',
  likes_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS reviews_user_novel_unique ON reviews (user_id, novel_id);
CREATE INDEX IF NOT EXISTS reviews_novel_idx ON reviews (novel_id);

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novel_id uuid REFERENCES novels(id) ON DELETE CASCADE,
  chapter_id uuid REFERENCES chapters(id) ON DELETE CASCADE,
  parent_id uuid,
  body text NOT NULL,
  spoiler boolean NOT NULL DEFAULT false,
  hidden boolean NOT NULL DEFAULT false,
  likes_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$ BEGIN
  ALTER TABLE comments
    ADD CONSTRAINT comments_parent_id_fkey
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS comments_novel_idx ON comments (novel_id, created_at);
CREATE INDEX IF NOT EXISTS comments_chapter_idx ON comments (chapter_id, created_at);

CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug text NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  visibility visibility_status NOT NULL DEFAULT 'private',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS collections_user_slug_unique ON collections (user_id, slug);

CREATE TABLE IF NOT EXISTS collection_items (
  collection_id uuid NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, novel_id)
);

CREATE TABLE IF NOT EXISTS follows (
  follower_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS achievements_key_unique ON achievements (key);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

INSERT INTO achievements (key, title, description)
VALUES
  ('first_chapter', 'First Chapter', 'Read your first chapter'),
  ('week_streak', 'Week Streak', 'Maintain a 7-day reading streak'),
  ('bookworm', 'Bookworm', 'Read 500 chapters'),
  ('month_streak', 'Month Streak', 'Maintain a 30-day reading streak'),
  ('completionist', 'Completionist', 'Finish 5 novels'),
  ('speed_reader', 'Speed Reader', 'Read 10 chapters in one day')
ON CONFLICT (key) DO UPDATE
SET title = EXCLUDED.title,
    description = EXCLUDED.description;
