from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import threading
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

try:
    import psycopg
    from psycopg.types.json import Jsonb
except ImportError as exc:
    raise SystemExit(
        "Python dependencies are missing. Run: python -m pip install -r scripts/requirements-ingest.txt"
    ) from exc


BASE_URL = "https://novelbin.com"
START_URL = "https://novelbin.com/sort/latest"
SOURCE_KEY = "novelbin"
SOURCE_NAME = "NovelBin"
SOURCE_RIGHTS_POLICY = "owned"
BAD_CONTENT_PARTS = [
    "acceptable.a-ads.com",
    "ERR_BLOCKED_BY_CLIENT",
    "This page has been blocked",
    "Base64-Image-Removed",
    "Report chapter",
    "Comments",
]
THREAD_LOCAL = threading.local()


@dataclass
class Chapter:
    number: int
    source_chapter_id: str
    title: str
    url: str
    content: str = ""
    content_hash: str | None = None
    word_count: int = 0


@dataclass
class NovelPreview:
    title: str
    url: str
    cover_preview: str
    author_preview: str
    is_new: bool
    badges: list[dict[str, Any]]
    latest_chapter: dict[str, str]


@dataclass
class NovelDetail:
    title: str
    url: str
    source_novel_id: str
    cover: str
    author: str
    genres: list[str]
    tags: list[str]
    status: str
    rating: str
    reviews: str
    description: str
    read_now_url: str
    chapters: list[Chapter]


@dataclass
class NovelProcessResult:
    title: str
    url: str
    chapters_indexed: int
    content_fetched: int
    content_existing: int
    content_missing: int
    content_skipped: int
    errors: list[dict[str, Any]]


def load_env(path: str = ".env") -> None:
    env_path = Path(path)
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue

        key, value = stripped.split("=", 1)
        value = value.strip()
        if (value.startswith('"') and value.endswith('"')) or (value.startswith("'") and value.endswith("'")):
            value = value[1:-1]
        os.environ.setdefault(key.strip(), value)


def clean_text(el: Any) -> str:
    if not el:
        return ""
    return " ".join(el.get_text(" ", strip=True).split())


def normalize_text(value: str | None) -> str:
    return " ".join((value or "").strip().split())


def slugify(text: str, fallback: str = "unknown") -> str:
    normalized = unicodedata.normalize("NFKD", text or "")
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii")
    ascii_text = ascii_text.lower()
    ascii_text = re.sub(r"[^a-z0-9\s-]", "", ascii_text)
    ascii_text = re.sub(r"\s+", "-", ascii_text)
    ascii_text = re.sub(r"-+", "-", ascii_text).strip("-")
    return (ascii_text or fallback)[:120]


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def unique_slug(title: str, url: str) -> str:
    return f"{slugify(title)}-{sha256_text(url)[:8]}"


def count_words(text: str) -> int:
    return len(re.findall(r"\b[\w'-]+\b", text or ""))


def parse_int(value: Any) -> int | None:
    if value is None:
        return None
    match = re.search(r"\d[\d,]*", str(value))
    return int(match.group(0).replace(",", "")) if match else None


def parse_rating(value: str) -> str | None:
    match = re.search(r"\d+(?:\.\d+)?", value or "")
    if not match:
        return None
    return f"{float(match.group(0)):.2f}"


def normalize_status(value: str) -> str:
    text = (value or "").lower()
    if "complete" in text:
        return "completed"
    if "hiatus" in text or "pause" in text:
        return "hiatus"
    if "ongoing" in text or "on going" in text:
        return "ongoing"
    return "unknown"


def page_url(start_url: str, page: int) -> str:
    return start_url if page == 1 else f"{start_url}?page={page}"


def get_img_url(img: Any, base_url: str) -> str:
    if not img:
        return ""
    for attr in ["data-src", "data-original", "data-lazy-src", "src"]:
        value = img.get(attr)
        if value and not value.startswith("data:image"):
            return urljoin(base_url, value)
    return ""


def extract_badges(row: Any) -> list[dict[str, Any]]:
    badges: list[dict[str, Any]] = []
    for badge in row.select(".label-title"):
        classes = [cls for cls in badge.get("class", []) if cls != "label-title"]
        badges.append({"classes": classes, "text": clean_text(badge)})
    return badges


def chapter_number_from(title: str, url: str, fallback: int) -> int:
    haystack = f"{title} {url}"
    patterns = [
        r"chapter[-_\s]+(\d+)",
        r"ch\.?\s*(\d+)",
        r"\b(\d+)\b",
    ]
    for pattern in patterns:
        match = re.search(pattern, haystack, flags=re.IGNORECASE)
        if match:
            try:
                number = int(match.group(1))
                if number > 0:
                    return number
            except ValueError:
                pass
    return fallback


def log(message: str, level: str = "INFO", indent: int = 0) -> None:
    prefix = " " * indent
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"{timestamp} [{level}] {prefix}{message}", flush=True)


def format_limit(value: int, noun: str) -> str:
    return f"all {noun}" if value == 0 else f"{value} {noun}"


def save_json_report(path: Path, payload: dict[str, Any]) -> None:
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


class NovelBinClient:
    def __init__(self, base_url: str, delay: float, request_retries: int, retry_backoff: float) -> None:
        self.base_url = base_url.rstrip("/")
        self.delay = delay
        self.request_retries = max(1, request_retries)
        self.retry_backoff = max(0, retry_backoff)
        self.session = requests.Session()
        self.session.headers.update(
            {
                "User-Agent": "Mozilla/5.0 (Novelya authorized importer)",
                "Referer": self.base_url + "/",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            }
        )

    def clone(self) -> "NovelBinClient":
        return NovelBinClient(self.base_url, self.delay, self.request_retries, self.retry_backoff)

    @property
    def config_key(self) -> tuple[str, float, int, float]:
        return (self.base_url, self.delay, self.request_retries, self.retry_backoff)

    def sleep(self) -> None:
        if self.delay > 0:
            time.sleep(self.delay)

    def get_html(self, url: str) -> str:
        last_error: Exception | None = None

        for attempt in range(1, self.request_retries + 1):
            try:
                response = self.session.get(url, timeout=45)
                response.raise_for_status()
                self.sleep()
                return response.text
            except Exception as exc:
                last_error = exc
                if attempt >= self.request_retries:
                    break

                wait_seconds = self.retry_backoff * attempt
                log(f"HTTP retry {attempt}/{self.request_retries} in {wait_seconds:.1f}s: {url} ({exc})", "WARN", 2)
                if wait_seconds > 0:
                    time.sleep(wait_seconds)

        raise RuntimeError(f"HTTP failed after {self.request_retries} attempts: {url}: {last_error}")

    def parse_latest_page(self, html: str, current_url: str) -> list[NovelPreview]:
        soup = BeautifulSoup(html, "html.parser")
        novels: list[NovelPreview] = []

        for row in soup.select(".list-novel .row"):
            title_a = row.select_one("h3.novel-title a")
            if not title_a:
                continue

            latest_chapter_a = row.select_one(".chapter-title")
            latest_href = ""
            if latest_chapter_a:
                latest_href = latest_chapter_a.get("href") or ""
                if not latest_href and latest_chapter_a.parent:
                    latest_href = latest_chapter_a.parent.get("href") or ""

            badges = extract_badges(row)
            badge_classes = [cls for badge in badges for cls in badge.get("classes", [])]

            novels.append(
                NovelPreview(
                    title=clean_text(title_a),
                    url=urljoin(current_url, title_a.get("href", "")),
                    cover_preview=get_img_url(row.select_one("img.cover"), current_url),
                    author_preview=clean_text(row.select_one(".author")),
                    is_new="label-new" in badge_classes,
                    badges=badges,
                    latest_chapter={
                        "title": clean_text(latest_chapter_a),
                        "url": urljoin(current_url, latest_href) if latest_href else "",
                    },
                )
            )

        return novels

    def parse_chapters_from_detail(self, html: str, novel_url: str) -> list[Chapter]:
        soup = BeautifulSoup(html, "html.parser")
        chapters: list[Chapter] = []
        seen: set[str] = set()

        for link in soup.select("#list-chapter a[href*='/chapter-'], .list-chapter a[href*='/chapter-']"):
            href = urljoin(novel_url, link.get("href", ""))
            if not href or href in seen:
                continue
            seen.add(href)

            title = normalize_text(link.get("title") or clean_text(link))
            number = chapter_number_from(title, href, len(chapters) + 1)
            chapters.append(
                Chapter(
                    number=number,
                    source_chapter_id=href.rstrip("/").split("/")[-1],
                    title=title or f"Chapter {number}",
                    url=href,
                )
            )

        return self.normalize_chapter_order(chapters)

    def parse_chapters_from_options(self, html: str, base_url: str) -> list[Chapter]:
        soup = BeautifulSoup(html or "", "html.parser")
        chapters: list[Chapter] = []
        seen: set[str] = set()

        for option in soup.select("option"):
            href = option.get("value", "").strip()
            url = urljoin(base_url, href)
            if not href or url in seen:
                continue
            seen.add(url)

            title = clean_text(option)
            source_chapter_id = option.get("chapter-id") or href.rstrip("/").split("/")[-1]
            number = chapter_number_from(title, href, len(chapters) + 1)
            chapters.append(
                Chapter(
                    number=number,
                    source_chapter_id=source_chapter_id,
                    title=title or f"Chapter {number}",
                    url=url,
                )
            )

        return self.normalize_chapter_order(chapters)

    def normalize_chapter_order(self, chapters: list[Chapter]) -> list[Chapter]:
        if not chapters:
            return []

        numbers = [chapter.number for chapter in chapters]
        if len(numbers) == len(set(numbers)):
            return sorted(chapters, key=lambda chapter: chapter.number)

        for index, chapter in enumerate(chapters, start=1):
            chapter.number = index
        return chapters

    def fetch_chapter_options(self, novel_id: str, current_chapter_url: str) -> list[Chapter]:
        if not novel_id or not current_chapter_url:
            return []

        current_chapter_id = current_chapter_url.rstrip("/").split("/")[-1]
        ajax_url = self.base_url + "/ajax/chapter-option"
        last_error: Exception | None = None

        for attempt in range(1, self.request_retries + 1):
            try:
                response = self.session.get(
                    ajax_url,
                    params={"novelId": novel_id, "currentChapterId": current_chapter_id},
                    headers={
                        "User-Agent": "Mozilla/5.0 (Novelya authorized importer)",
                        "Referer": current_chapter_url,
                        "X-Requested-With": "XMLHttpRequest",
                        "Accept": "text/html,*/*;q=0.8",
                    },
                    timeout=45,
                )
                response.raise_for_status()
                self.sleep()
                return self.parse_chapters_from_options(response.text, current_chapter_url)
            except Exception as exc:
                last_error = exc
                if attempt >= self.request_retries:
                    break

                wait_seconds = self.retry_backoff * attempt
                log(f"AJAX retry {attempt}/{self.request_retries} in {wait_seconds:.1f}s ({exc})", "WARN", 4)
                if wait_seconds > 0:
                    time.sleep(wait_seconds)

        raise RuntimeError(f"AJAX chapter list failed after {self.request_retries} attempts: {last_error}")

    def parse_detail_page(self, html: str, novel_url: str, preview: NovelPreview) -> NovelDetail:
        soup = BeautifulSoup(html, "html.parser")
        title_el = soup.select_one("h3.title[itemprop='name'], h3.title")
        image_meta = soup.select_one("meta[itemprop='image']")
        cover_img = soup.select_one(".book img, img.lazy")
        author_meta = soup.select_one("span[itemprop='author'] meta[itemprop='name']")
        rating_el = soup.select_one("[itemprop='ratingValue']")
        review_el = soup.select_one("[itemprop='reviewCount']")
        status_el = soup.select_one(".info-meta a.text-primary")
        description_el = soup.select_one("#novel-description-content")
        read_now_a = soup.select_one("a.btn-read-now")
        rating_node = soup.select_one("#rating[data-novel-id], [data-novel-id]")

        cover_url = image_meta.get("content", "") if image_meta else ""
        if not cover_url or cover_url.startswith("data:image"):
            cover_url = get_img_url(cover_img, novel_url)

        genres = []
        for link in soup.select(".info-meta li a[href*='/genre/']"):
            genre = clean_text(link)
            if genre:
                genres.append(genre)

        chapters = self.parse_chapters_from_detail(html, novel_url)

        return NovelDetail(
            title=clean_text(title_el) or preview.title,
            url=novel_url,
            source_novel_id=rating_node.get("data-novel-id", "") if rating_node else "",
            cover=urljoin(novel_url, cover_url) if cover_url else preview.cover_preview,
            author=(author_meta.get("content", "") if author_meta else "") or preview.author_preview,
            genres=genres,
            tags=[],
            status=clean_text(status_el),
            rating=clean_text(rating_el),
            reviews=clean_text(review_el),
            description=clean_text(description_el),
            read_now_url=urljoin(novel_url, read_now_a.get("href", "")) if read_now_a else "",
            chapters=chapters,
        )

    def clean_chapter_content(self, html: str) -> str:
        soup = BeautifulSoup(html or "", "html.parser")
        content_el = soup.select_one("#chr-content") or soup.select_one(".chr-c")
        if not content_el:
            return ""

        for tag in content_el.select("script, style, iframe, ins, .js-ad-slot, #frame, noscript"):
            tag.decompose()

        paragraphs: list[str] = []
        candidates = [child for child in content_el.children if getattr(child, "name", None) in {"p", "div"}]
        if not candidates:
            candidates = content_el.find_all(["p", "div"])

        for node in candidates:
            text = node.get_text(" ", strip=True)
            if not text:
                continue
            if any(bad.lower() in text.lower() for bad in BAD_CONTENT_PARTS):
                continue
            paragraphs.append(text)

        text = "\n\n".join(paragraphs) if paragraphs else content_el.get_text("\n", strip=True)
        return re.sub(r"\n{3,}", "\n\n", text).strip()

    def scrape_chapter_content(self, chapter: Chapter) -> Chapter:
        html = self.get_html(chapter.url)
        soup = BeautifulSoup(html, "html.parser")
        title_el = soup.select_one(".chr-title, .chapter-title, h1.chr-title")
        title = clean_text(title_el) or chapter.title
        content = self.clean_chapter_content(html)

        chapter.title = title
        chapter.content = content
        chapter.content_hash = sha256_text(content) if content else None
        chapter.word_count = count_words(content)
        return chapter


class NovelyaDb:
    def __init__(self, database_url: str) -> None:
        self.database_url = database_url
        self.conn = psycopg.connect(database_url)

    def reconnect(self) -> None:
        try:
            self.conn.close()
        except Exception:
            pass
        self.conn = psycopg.connect(self.database_url)

    def close(self) -> None:
        try:
            self.conn.close()
        except Exception:
            pass

    def commit(self) -> None:
        try:
            self.conn.commit()
        except (psycopg.OperationalError, psycopg.InterfaceError) as exc:
            log(f"Database commit failed, trying to reconnect... ({exc})", "WARN")
            try:
                self.reconnect()
                self.conn.commit()
            except Exception as e:
                log(f"Reconnected commit failed: {e}", "ERROR")
                raise

    def rollback(self) -> None:
        try:
            self.conn.rollback()
        except Exception:
            pass

    def upsert_source(self) -> str:
        with self.conn.cursor() as cur:
            cur.execute(
                """
                insert into sources (key, name, base_url, kind, rights_policy, updated_at)
                values (%s, %s, %s, %s, %s, now())
                on conflict (key) do update set
                  name = excluded.name,
                  base_url = excluded.base_url,
                  kind = excluded.kind,
                  rights_policy = excluded.rights_policy,
                  enabled = true,
                  updated_at = now()
                returning id
                """,
                (SOURCE_KEY, SOURCE_NAME, BASE_URL, "novelbin", SOURCE_RIGHTS_POLICY),
            )
            return str(cur.fetchone()[0])

    def start_run(self, source_id: str) -> str:
        with self.conn.cursor() as cur:
            cur.execute(
                """
                insert into scrape_runs (source_id, trigger, status)
                values (%s, %s, 'running')
                returning id
                """,
                (source_id, "local-python-novelbin"),
            )
            return str(cur.fetchone()[0])

    def finish_run(self, run_id: str, status: str, pages_seen: int, novels_seen: int, chapters_seen: int, errors: list[dict[str, Any]]) -> None:
        def _run_query():
            with self.conn.cursor() as cur:
                cur.execute(
                    """
                    update scrape_runs
                    set status = %s,
                        pages_seen = %s,
                        novels_seen = %s,
                        chapters_seen = %s,
                        errors = %s,
                        finished_at = now()
                    where id = %s
                    """,
                    (status, pages_seen, novels_seen, chapters_seen, Jsonb(errors), run_id),
                )
        try:
            _run_query()
        except (psycopg.OperationalError, psycopg.InterfaceError) as exc:
            log(f"Database connection lost during finish_run, trying to reconnect... ({exc})", "WARN")
            try:
                self.reconnect()
                _run_query()
            except Exception as e:
                log(f"Reconnected finish_run failed: {e}", "ERROR")
                raise

    def upsert_novel(self, source_id: str, preview: NovelPreview, detail: NovelDetail) -> str:
        title = detail.title or preview.title
        url = detail.url or preview.url
        slug = unique_slug(title, url)
        metadata = {"latestChapter": preview.latest_chapter}
        rating = parse_rating(detail.rating)
        reviews_count = parse_int(detail.reviews)
        chapters_count = len(detail.chapters)

        with self.conn.cursor() as cur:
            cur.execute(
                """
                insert into novels (
                  source_id, source_novel_id, slug, title, normalized_title, original_url,
                  author_name, description, status, rating, rating_text, reviews_count,
                  chapters_count, cover_url, read_now_url, is_new, badges, metadata,
                  last_seen_at, updated_at
                )
                values (
                  %s, nullif(%s, ''), %s, %s, %s, %s,
                  nullif(%s, ''), %s, %s, %s, nullif(%s, ''), %s,
                  %s, nullif(%s, ''), nullif(%s, ''), %s, %s, %s,
                  now(), now()
                )
                on conflict (source_id, original_url) do update set
                  source_novel_id = coalesce(excluded.source_novel_id, novels.source_novel_id),
                  title = excluded.title,
                  normalized_title = excluded.normalized_title,
                  author_name = excluded.author_name,
                  description = excluded.description,
                  status = excluded.status,
                  rating = excluded.rating,
                  rating_text = excluded.rating_text,
                  reviews_count = excluded.reviews_count,
                  chapters_count = greatest(novels.chapters_count, excluded.chapters_count),
                  cover_url = coalesce(excluded.cover_url, novels.cover_url),
                  read_now_url = coalesce(excluded.read_now_url, novels.read_now_url),
                  is_new = excluded.is_new,
                  badges = excluded.badges,
                  metadata = excluded.metadata,
                  last_seen_at = now(),
                  updated_at = now()
                returning id
                """,
                (
                    source_id,
                    detail.source_novel_id,
                    slug,
                    title,
                    title.lower(),
                    url,
                    detail.author,
                    detail.description,
                    normalize_status(detail.status),
                    rating,
                    detail.rating,
                    reviews_count,
                    chapters_count,
                    detail.cover,
                    detail.read_now_url,
                    preview.is_new,
                    Jsonb(preview.badges),
                    Jsonb(metadata),
                ),
            )
            novel_id = str(cur.fetchone()[0])

            cur.execute(
                """
                insert into novel_stats (novel_id, updated_at)
                values (%s, now())
                on conflict (novel_id) do nothing
                """,
                (novel_id,),
            )

            return novel_id

    def sync_taxonomy(self, novel_id: str, table: str, join_table: str, join_column: str, names: list[str]) -> None:
        seen: set[str] = set()
        rows = []
        for name in names:
            clean = normalize_text(name)
            slug = slugify(clean)
            if not clean or slug in seen:
                continue
            seen.add(slug)
            rows.append((clean, slug))

        # FIX 1 : tri par slug pour garantir un ordre d'acquisition des verrous
        # identique entre tous les workers, ce qui elimine la grande majorite des deadlocks.
        rows.sort(key=lambda r: r[1])

        with self.conn.cursor() as cur:
            for name, slug in rows:
                # FIX 2 : retry avec backoff exponentiel sur DeadlockDetected.
                # Filet de securite pour les rares cas ou le tri seul ne suffit pas
                # (ex : restructuration d'index B-tree sur UUID genere a la volee).
                for attempt in range(4):
                    try:
                        cur.execute(
                            f"""
                            insert into {table} (name, slug)
                            values (%s, %s)
                            on conflict (slug) do update set name = excluded.name
                            returning id
                            """,
                            (name, slug),
                        )
                        taxonomy_id = cur.fetchone()[0]
                        cur.execute(
                            f"""
                            insert into {join_table} (novel_id, {join_column})
                            values (%s, %s)
                            on conflict do nothing
                            """,
                            (novel_id, taxonomy_id),
                        )
                        break  # succes : on sort de la boucle retry
                    except psycopg.errors.DeadlockDetected:
                        self.conn.rollback()
                        if attempt == 3:
                            raise
                        wait = 0.05 * (2 ** attempt)  # 50ms, 100ms, 200ms
                        log(
                            f"deadlock on {table} slug={slug!r}, retry {attempt + 1}/3 in {wait:.2f}s",
                            "WARN",
                            6,
                        )
                        time.sleep(wait)

    def existing_content_numbers(self, novel_id: str) -> set[int]:
        with self.conn.cursor() as cur:
            cur.execute(
                """
                select number
                from chapters
                where novel_id = %s
                  and content is not null
                  and length(content) > 0
                """,
                (novel_id,),
            )
            return {int(row[0]) for row in cur.fetchall()}

    def upsert_chapter(self, novel_id: str, chapter: Chapter) -> None:
        with self.conn.cursor() as cur:
            cur.execute(
                """
                insert into chapters (
                  novel_id, source_chapter_id, number, slug, title, original_url,
                  content, content_hash, word_count, is_locked, scraped_at, updated_at
                )
                values (%s, nullif(%s, ''), %s, %s, %s, %s, %s, %s, %s, false, now(), now())
                on conflict (novel_id, number) do update set
                  source_chapter_id = coalesce(excluded.source_chapter_id, chapters.source_chapter_id),
                  slug = excluded.slug,
                  title = excluded.title,
                  original_url = excluded.original_url,
                  content = coalesce(nullif(excluded.content, ''), chapters.content),
                  content_hash = coalesce(excluded.content_hash, chapters.content_hash),
                  word_count = greatest(chapters.word_count, excluded.word_count),
                  is_locked = false,
                  scraped_at = now(),
                  updated_at = now()
                """,
                (
                    novel_id,
                    chapter.source_chapter_id,
                    chapter.number,
                    f"{chapter.number:05d}-{slugify(chapter.title)}",
                    chapter.title,
                    chapter.url,
                    chapter.content,
                    chapter.content_hash,
                    chapter.word_count,
                ),
            )


def load_state(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}


def save_state(path: Path, state: dict[str, Any]) -> None:
    path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def thread_client(template: NovelBinClient) -> NovelBinClient:
    client = getattr(THREAD_LOCAL, "novelbin_client", None)
    if not isinstance(client, NovelBinClient) or client.config_key != template.config_key:
        client = template.clone()
        THREAD_LOCAL.novelbin_client = client
    return client


def scrape_chapter_content_thread(template: NovelBinClient, chapter: Chapter) -> Chapter:
    return thread_client(template).scrape_chapter_content(chapter)


def process_novel(
    client: NovelBinClient,
    db: NovelyaDb,
    source_id: str,
    preview: NovelPreview,
    args: argparse.Namespace,
) -> NovelProcessResult:
    detail_html = client.get_html(preview.url)
    detail = client.parse_detail_page(detail_html, preview.url, preview)
    result = NovelProcessResult(
        title=detail.title or preview.title,
        url=preview.url,
        chapters_indexed=0,
        content_fetched=0,
        content_existing=0,
        content_missing=0,
        content_skipped=0,
        errors=[],
    )

    log(
        f"detail ok: source_id={detail.source_novel_id or 'missing'} "
        f"genres={len(detail.genres)} chapters_detail={len(detail.chapters)}",
        indent=4,
    )

    try:
        ajax_chapters = client.fetch_chapter_options(detail.source_novel_id, detail.read_now_url)
        if ajax_chapters:
            detail.chapters = ajax_chapters
            log(f"ajax chapter index ok: {len(detail.chapters)} chapters", indent=4)
        else:
            log("ajax chapter index empty; using detail page index", "WARN", 4)
    except Exception as exc:
        message = str(exc)[:700]
        result.errors.append({"type": "chapter-index", "url": preview.url, "title": preview.title, "message": message})
        log(f"ajax chapter index failed; using detail page index: {message}", "WARN", 4)

    if args.max_chapters_per_novel:
        log(
            f"chapter limit active: keeping {args.max_chapters_per_novel}/{len(detail.chapters)} chapters",
            "WARN",
            4,
        )
        detail.chapters = detail.chapters[: args.max_chapters_per_novel]

    if not detail.chapters:
        result.errors.append(
            {
                "type": "chapter-index-empty",
                "url": preview.url,
                "title": preview.title,
                "message": "no chapters found from detail page or ajax index",
            }
        )
        log("no chapters found for this novel", "ERROR", 4)

    novel_id = db.upsert_novel(source_id, preview, detail)
    db.sync_taxonomy(novel_id, "genres", "novel_genres", "genre_id", detail.genres)
    db.sync_taxonomy(novel_id, "tags", "novel_tags", "tag_id", detail.tags)

    existing_content = db.existing_content_numbers(novel_id)
    total_chapters = len(detail.chapters)
    result.chapters_indexed = total_chapters
    log(f"database upsert ok: chapters={total_chapters} existing_content={len(existing_content)}", indent=4)

    chapters_to_fetch: list[tuple[int, Chapter, bool]] = []

    for position, chapter in enumerate(detail.chapters, start=1):
        should_fetch = args.fetch_chapter_content and (args.force_content or chapter.number not in existing_content)
        should_log_chapter = args.chapter_log_every > 0 and (
            position == 1 or position == total_chapters or position % args.chapter_log_every == 0
        )

        if should_fetch:
            chapters_to_fetch.append((position, chapter, should_log_chapter))
        elif args.fetch_chapter_content:
            result.content_existing += 1
            if should_log_chapter:
                log(f"chapter {position}/{total_chapters} #{chapter.number} already has content", indent=6)
        else:
            result.content_skipped += 1
            if should_log_chapter:
                log(f"chapter {position}/{total_chapters} #{chapter.number} metadata only", "WARN", 6)

    def record_fetched(position: int, chapter: Chapter, should_log_chapter: bool) -> None:
        if chapter.content:
            result.content_fetched += 1
            if should_log_chapter:
                log(
                    f"chapter {position}/{total_chapters} #{chapter.number} fetched: "
                    f"{chapter.word_count} words",
                    indent=6,
                )
            return

        result.content_missing += 1
        message = "empty chapter content after scrape"
        result.errors.append(
            {
                "type": "chapter-content-empty",
                "novel": result.title,
                "chapter": chapter.number,
                "url": chapter.url,
                "message": message,
            }
        )
        log(f"chapter {position}/{total_chapters} #{chapter.number} empty content: {chapter.url}", "WARN", 6)

    def record_fetch_error(position: int, chapter: Chapter, exc: Exception) -> None:
        result.content_missing += 1
        message = str(exc)[:700]
        result.errors.append(
            {
                "type": "chapter-content",
                "novel": result.title,
                "chapter": chapter.number,
                "url": chapter.url,
                "message": message,
            }
        )
        log(f"chapter {position}/{total_chapters} #{chapter.number} failed: {message}", "ERROR", 6)

    if chapters_to_fetch and args.chapter_workers > 1:
        worker_count = min(args.chapter_workers, len(chapters_to_fetch))
        log(f"fetching {len(chapters_to_fetch)} chapter contents with {worker_count} workers", indent=6)
        with ThreadPoolExecutor(max_workers=worker_count) as executor:
            future_map = {
                executor.submit(scrape_chapter_content_thread, client, chapter): (position, chapter, should_log)
                for position, chapter, should_log in chapters_to_fetch
            }
            for future in as_completed(future_map):
                position, chapter, should_log_chapter = future_map[future]
                try:
                    record_fetched(position, future.result(), should_log_chapter)
                except Exception as exc:
                    record_fetch_error(position, chapter, exc)
    else:
        for position, chapter, should_log_chapter in chapters_to_fetch:
            try:
                record_fetched(position, client.scrape_chapter_content(chapter), should_log_chapter)
            except Exception as exc:
                record_fetch_error(position, chapter, exc)

    for chapter in detail.chapters:
        db.upsert_chapter(novel_id, chapter)

    return result


def process_novel_thread(database_url: str, source_id: str, preview: NovelPreview, args: argparse.Namespace) -> NovelProcessResult:
    client = NovelBinClient(args.base_url, args.delay, args.request_retries, args.retry_backoff)
    db = NovelyaDb(database_url)

    try:
        result = process_novel(client, db, source_id, preview, args)
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Complete local NovelBin importer for Novelya.")
    parser.add_argument("--start-url", default=os.getenv("NOVELBIN_START_URL", START_URL))
    parser.add_argument("--base-url", default=os.getenv("NOVELBIN_BASE_URL", BASE_URL))
    parser.add_argument("--start-page", type=int, default=1)
    parser.add_argument("--max-pages", type=int, default=0, help="0 means all pages.")
    parser.add_argument("--max-novels", type=int, default=0, help="0 means all novels.")
    parser.add_argument("--max-chapters-per-novel", type=int, default=0, help="0 means all chapters.")
    parser.add_argument("--delay", type=float, default=float(os.getenv("NOVELBIN_REQUEST_DELAY_MS", "0") or 0) / 1000)
    parser.add_argument("--state-file", default="novelbin_local_ingest_state.json")
    parser.add_argument("--report-file", default="novelbin_local_ingest_report.json")
    parser.add_argument("--chapter-log-every", type=int, default=1, help="Log every N chapters. 1 logs every chapter.")
    parser.add_argument("--novel-workers", type=int, default=int(os.getenv("NOVELBIN_NOVEL_WORKERS", "4") or 4))
    parser.add_argument("--chapter-workers", type=int, default=int(os.getenv("NOVELBIN_CHAPTER_WORKERS", "8") or 8))
    parser.add_argument("--request-retries", type=int, default=3)
    parser.add_argument("--retry-backoff", type=float, default=2.0, help="Seconds multiplied by the retry attempt.")
    parser.add_argument("--stop-after-duplicate-pages", type=int, default=2000)
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--force-content", action="store_true")
    parser.add_argument("--no-chapter-content", dest="fetch_chapter_content", action="store_false")
    parser.set_defaults(fetch_chapter_content=True)
    return parser.parse_args()


def main() -> int:
    load_env()
    args = parse_args()
    args.novel_workers = max(1, int(args.novel_workers))
    args.chapter_workers = max(1, int(args.chapter_workers))
    args.chapter_log_every = max(0, int(args.chapter_log_every))
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise SystemExit("DATABASE_URL is missing. Put it in .env first.")

    state_path = Path(args.state_file)
    report_path = Path(args.report_file)
    state = load_state(state_path) if args.resume else {}
    start_page = int(state.get("next_page", args.start_page))

    client = NovelBinClient(args.base_url, args.delay, args.request_retries, args.retry_backoff)
    db = NovelyaDb(database_url)
    pages_seen = 0
    novels_seen = 0
    chapters_seen = 0
    errors: list[dict[str, Any]] = []
    started_at = datetime.now(timezone.utc).isoformat()
    report: dict[str, Any] = {
        "started_at": started_at,
        "finished_at": None,
        "status": "running",
        "config": {
            "start_url": args.start_url,
            "base_url": args.base_url,
            "start_page": start_page,
            "max_pages": args.max_pages,
            "max_novels": args.max_novels,
            "max_chapters_per_novel": args.max_chapters_per_novel,
            "fetch_chapter_content": args.fetch_chapter_content,
            "force_content": args.force_content,
            "resume": args.resume,
            "delay": args.delay,
            "novel_workers": args.novel_workers,
            "chapter_workers": args.chapter_workers,
            "request_retries": args.request_retries,
            "stop_after_duplicate_pages": args.stop_after_duplicate_pages,
        },
        "totals": {"pages": 0, "novels": 0, "chapters": 0, "errors": 0},
        "novels": [],
        "errors": [],
    }

    def persist_report(status: str = "running") -> None:
        report["status"] = status
        report["totals"] = {
            "pages": pages_seen,
            "novels": novels_seen,
            "chapters": chapters_seen,
            "errors": len(errors),
        }
        report["errors"] = errors
        if status != "running":
            report["finished_at"] = datetime.now(timezone.utc).isoformat()
        save_json_report(report_path, report)

    def record_novel_success(page: int, index: int, preview: NovelPreview, result: NovelProcessResult) -> None:
        nonlocal novels_seen, chapters_seen

        novels_seen += 1
        chapters_seen += result.chapters_indexed
        errors.extend(result.errors)
        report["novels"].append(asdict(result))
        log(
            f"[{page}.{index}] saved: {result.title} | chapters={result.chapters_indexed} "
            f"fetched={result.content_fetched} existing={result.content_existing} "
            f"missing={result.content_missing} skipped={result.content_skipped}",
            indent=4,
        )
        save_state(
            state_path,
            {
                "next_page": page,
                "last_url": preview.url,
                "novels_seen": novels_seen,
                "chapters_seen": chapters_seen,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        persist_report()

    def record_novel_failure(page: int, index: int, preview: NovelPreview, exc: Exception) -> None:
        message = str(exc)[:700]
        errors.append({"type": "novel", "url": preview.url, "title": preview.title, "message": message})
        log(f"[{page}.{index}] novel error: {preview.title}: {message}", "ERROR", 4)
        persist_report()

    try:
        log("Novelya local NovelBin ingest starting")
        log(
            "Mode: "
            f"pages={format_limit(args.max_pages, 'pages')} | "
            f"novels={format_limit(args.max_novels, 'novels')} | "
            f"chapters={format_limit(args.max_chapters_per_novel, 'chapters/novel')} | "
            f"content={'yes' if args.fetch_chapter_content else 'no'} | "
            f"resume={'yes' if args.resume else 'no'} | "
            f"workers=novels:{args.novel_workers}/chapters:{args.chapter_workers}",
        )
        if args.max_pages or args.max_novels or args.max_chapters_per_novel:
            log("A max-* limit is active. Remove max-* flags for the full launch import.", "WARN")
        log(f"State file: {state_path}")
        log(f"Report file: {report_path}")

        source_id = db.upsert_source()
        run_id = db.start_run(source_id)
        report["run_id"] = run_id
        db.commit()
        persist_report()

        seen_urls: set[str] = set()
        page = start_page
        duplicate_pages_seen = 0

        while args.max_pages == 0 or pages_seen < args.max_pages:
            current_url = page_url(args.start_url, page)
            log(f"Page {page}: {current_url}")
            try:
                html = client.get_html(current_url)
                previews = client.parse_latest_page(html, current_url)
            except Exception as exc:
                errors.append({"type": "page", "page": page, "message": str(exc)[:700]})
                log(f"page error: {exc}", "ERROR", 2)
                break

            new_previews = [preview for preview in previews if preview.url not in seen_urls]
            for preview in new_previews:
                seen_urls.add(preview.url)

            if not previews:
                log("no novels found on this page; stopping", indent=2)
                break

            pages_seen += 1

            if not new_previews:
                duplicate_pages_seen += 1
                log(
                    f"page has only duplicates ({duplicate_pages_seen}/{args.stop_after_duplicate_pages}); "
                    "checking next page before stopping",
                    "WARN",
                    2,
                )
                if duplicate_pages_seen >= args.stop_after_duplicate_pages:
                    log("duplicate page threshold reached; stopping", indent=2)
                    break

                page += 1
                save_state(
                    state_path,
                    {
                        "next_page": page,
                        "novels_seen": novels_seen,
                        "chapters_seen": chapters_seen,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                )
                persist_report()
                continue

            duplicate_pages_seen = 0
            log(f"page parsed: {len(previews)} novels, {len(new_previews)} new in this run", indent=2)

            remaining = args.max_novels - novels_seen if args.max_novels else len(new_previews)
            page_previews = list(enumerate(new_previews[:remaining], start=1))

            if args.novel_workers > 1 and len(page_previews) > 1:
                worker_count = min(args.novel_workers, len(page_previews))
                log(f"processing {len(page_previews)} novels with {worker_count} workers", indent=2)
                with ThreadPoolExecutor(max_workers=worker_count) as executor:
                    future_map = {
                        executor.submit(process_novel_thread, database_url, source_id, preview, args): (index, preview)
                        for index, preview in page_previews
                    }
                    for future in as_completed(future_map):
                        index, preview = future_map[future]
                        try:
                            record_novel_success(page, index, preview, future.result())
                        except KeyboardInterrupt:
                            raise
                        except Exception as exc:
                            record_novel_failure(page, index, preview, exc)
            else:
                for index, preview in page_previews:
                    log(f"[{page}.{index}] {preview.title}", indent=2)
                    try:
                        result = process_novel_thread(database_url, source_id, preview, args)
                        record_novel_success(page, index, preview, result)
                    except KeyboardInterrupt:
                        raise
                    except Exception as exc:
                        record_novel_failure(page, index, preview, exc)

            if args.max_novels and novels_seen >= args.max_novels:
                break

            page += 1
            save_state(
                state_path,
                {
                    "next_page": page,
                    "novels_seen": novels_seen,
                    "chapters_seen": chapters_seen,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            persist_report()

        status = "partial" if errors else "success"
        try:
            db.finish_run(run_id, status, pages_seen, novels_seen, chapters_seen, errors)
            db.commit()
        except Exception as db_exc:
            log(f"Could not update final status in database (connection lost): {db_exc}", "ERROR")
        persist_report(status)
        log(f"DONE status={status} pages={pages_seen} novels={novels_seen} chapters={chapters_seen} errors={len(errors)}")
        if errors:
            log(f"Open {report_path} to inspect every missing chapter/error.", "WARN")
        return 0 if not errors else 1
    except KeyboardInterrupt:
        persist_report("interrupted")
        log("Interrupted. You can resume with --resume.", "WARN")
        return 130
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())