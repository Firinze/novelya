CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE novel_status AS ENUM ('ongoing', 'completed', 'hiatus', 'unknown');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  name text NOT NULL,
  base_url text NOT NULL,
  kind text NOT NULL DEFAULT 'json_feed',
  rights_policy text NOT NULL DEFAULT 'licensed_or_owned',
  enabled boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS sources_key_unique ON sources (key);

CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES sources(id) ON DELETE SET NULL,
  bucket text NOT NULL DEFAULT 'novelya-assets',
  object_key text NOT NULL,
  original_url text,
  content_type text,
  byte_size integer,
  checksum varchar(64),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS assets_object_key_unique ON assets (object_key);
CREATE INDEX IF NOT EXISTS assets_original_url_idx ON assets (original_url);

CREATE TABLE IF NOT EXISTS novels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES sources(id) ON DELETE RESTRICT,
  source_novel_id text,
  slug text NOT NULL,
  title text NOT NULL,
  normalized_title text NOT NULL,
  original_url text NOT NULL,
  author_name text,
  description text NOT NULL DEFAULT '',
  status novel_status NOT NULL DEFAULT 'unknown',
  language varchar(16) NOT NULL DEFAULT 'en',
  rating numeric(4, 2),
  rating_text text,
  reviews_count integer,
  chapters_count integer NOT NULL DEFAULT 0,
  cover_asset_id uuid REFERENCES assets(id) ON DELETE SET NULL,
  cover_url text,
  read_now_url text,
  is_new boolean NOT NULL DEFAULT false,
  badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS novels_slug_unique ON novels (slug);
CREATE UNIQUE INDEX IF NOT EXISTS novels_source_url_unique ON novels (source_id, original_url);
CREATE UNIQUE INDEX IF NOT EXISTS novels_source_novel_id_unique ON novels (source_id, source_novel_id) WHERE source_novel_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS novels_status_idx ON novels (status);
CREATE INDEX IF NOT EXISTS novels_normalized_title_idx ON novels (normalized_title);

CREATE TABLE IF NOT EXISTS genres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS genres_slug_unique ON genres (slug);

CREATE TABLE IF NOT EXISTS tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS tags_slug_unique ON tags (slug);

CREATE TABLE IF NOT EXISTS novel_genres (
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  genre_id uuid NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (novel_id, genre_id)
);

CREATE TABLE IF NOT EXISTS novel_tags (
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (novel_id, tag_id)
);

CREATE TABLE IF NOT EXISTS chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  source_chapter_id text,
  number integer NOT NULL,
  slug text NOT NULL,
  title text NOT NULL,
  original_url text NOT NULL,
  content text NOT NULL DEFAULT '',
  content_hash varchar(64),
  word_count integer NOT NULL DEFAULT 0,
  content_asset_id uuid REFERENCES assets(id) ON DELETE SET NULL,
  is_locked boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  scraped_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS chapters_novel_number_unique ON chapters (novel_id, number);
CREATE UNIQUE INDEX IF NOT EXISTS chapters_novel_url_unique ON chapters (novel_id, original_url);
CREATE UNIQUE INDEX IF NOT EXISTS chapters_novel_source_chapter_id_unique ON chapters (novel_id, source_chapter_id) WHERE source_chapter_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS chapters_content_hash_idx ON chapters (content_hash);

CREATE TABLE IF NOT EXISTS scrape_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES sources(id) ON DELETE SET NULL,
  trigger text NOT NULL,
  status text NOT NULL DEFAULT 'running',
  pages_seen integer NOT NULL DEFAULT 0,
  novels_seen integer NOT NULL DEFAULT 0,
  chapters_seen integer NOT NULL DEFAULT 0,
  errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

CREATE INDEX IF NOT EXISTS scrape_runs_source_started_idx ON scrape_runs (source_id, started_at);
