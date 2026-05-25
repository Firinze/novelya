import { useState } from 'react';
import {
  IconSearch,
  IconX,
  IconStar,
  IconLayoutGrid,
  IconList,
  IconBookmark,
  IconChevronLeft,
  IconChevronRight,
  IconFilter,
  IconCircleCheck,
} from '@tabler/icons-react';
import { Link, useLoaderData, useNavigate, useSearchParams } from 'react-router';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './search-results.module.css';

export function meta() {
  return [{ title: 'Search Results — Novelya' }];
}

const statusOptions = ['All', 'Ongoing', 'Completed', 'Hiatus'];
const chapterOptions = ['Any', '< 100', '100 - 500', '500+'];
const ratingOptions = ['All', '4.5+', '4.0+', '3.5+'];
const yearOptions = ['All', '2026', '2025', '2024', '2023', '2022'];
const languageOptions = ['All', 'English', 'Korean', 'Chinese'];
const sortOptions = ['Relevance', 'Latest First', 'Most Popular', 'Best Rating', 'Most Chapters'];

function parsePage(value: string | null) {
  const page = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function paginationItems(page: number, totalPages: number) {
  if (totalPages <= 4) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const items: Array<number | string> = [1, 2, 3];
  if (totalPages > 4) items.push('...');
  items.push(totalPages);
  return items;
}

function statusToDb(value: string | null) {
  if (value === 'Completed') return 'completed';
  if (value === 'Hiatus') return 'hiatus';
  if (value === 'Ongoing') return 'ongoing';
  return undefined;
}

function statusToLabel(value: string | null) {
  if (value === 'completed') return 'Completed';
  if (value === 'hiatus') return 'Hiatus';
  if (value === 'ongoing') return 'Ongoing';
  return 'All';
}

function chapterRangeToDb(value: string | null) {
  if (value === '< 100') return 'lt100';
  if (value === '100 - 500') return '100-500';
  if (value === '500+') return '500plus';
  return undefined;
}

function ratingToMin(value: string | null) {
  if (!value || value === 'All') return undefined;
  const parsed = Number.parseFloat(value.replace('+', ''));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function languageToCode(value: string | null) {
  if (value === 'English') return 'en';
  if (value === 'Korean') return 'ko';
  if (value === 'Chinese') return 'zh';
  return undefined;
}

function sortToOrder(value: string | null) {
  if (value === 'Most Popular') return 'trending';
  if (value === 'Best Rating') return 'rating';
  if (value === 'Most Chapters') return 'chapters';
  return 'latest';
}

function parseYear(value: string | null) {
  const year = Number.parseInt(value ?? '', 10);
  return Number.isFinite(year) && year > 1900 ? year : undefined;
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') ?? '';
  return getNovelsPageData({
    search: q,
    genreSlug: url.searchParams.get('genre') || undefined,
    status: statusToDb(url.searchParams.get('status')),
    chapterRange: chapterRangeToDb(url.searchParams.get('chapters')),
    ratingMin: ratingToMin(url.searchParams.get('rating')),
    year: parseYear(url.searchParams.get('year')),
    language: languageToCode(url.searchParams.get('language')),
    order: sortToOrder(url.searchParams.get('sort')),
    page: parsePage(url.searchParams.get('page')),
    limit: 20,
  });
}

export default function SearchResultsPage() {
  const data = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const activeTab = searchParams.get('type') === 'genres' ? 'genres' : searchParams.get('type') === 'novels' ? 'novels' : 'all';
  const [searchSaved, setSearchSaved] = useState(false);
  const [showKeywordFilter, setShowKeywordFilter] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [genreSlug, setGenreSlug] = useState(searchParams.get('genre') ?? '');
  const [status, setStatus] = useState(statusToLabel(searchParams.get('status')));
  const [chaptersFilter, setChaptersFilter] = useState(searchParams.get('chapters') ?? 'Any');
  const [ratingFilter, setRatingFilter] = useState(searchParams.get('rating') ?? 'All');
  const [yearFilter, setYearFilter] = useState(searchParams.get('year') ?? 'All');
  const [languageFilter, setLanguageFilter] = useState(searchParams.get('language') ?? 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') ?? 'Relevance');

  const allResults = data.novels;
  const pages = paginationItems(data.pagination.page, data.pagination.totalPages);
  const firstResult = data.pagination.total === 0 ? 0 : (data.pagination.page - 1) * data.pagination.limit + 1;
  const lastResult = Math.min(data.pagination.total, data.pagination.page * data.pagination.limit);
  const matchingGenres = q
    ? data.genres.filter((genre) => genre.name.toLowerCase().includes(q.toLowerCase()))
    : data.genres;
  const relatedSearches = matchingGenres.length > 0 ? matchingGenres.slice(0, 5).map((genre) => genre.name) : data.genres.slice(0, 5).map((genre) => genre.name);
  const buildPath = (page = 1, nextType = activeTab, nextSort = sortBy) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (nextType !== 'all') params.set('type', nextType);
    if (genreSlug) params.set('genre', genreSlug);
    if (status !== 'All') params.set('status', status);
    if (chaptersFilter !== 'Any') params.set('chapters', chaptersFilter);
    if (ratingFilter !== 'All') params.set('rating', ratingFilter);
    if (yearFilter !== 'All') params.set('year', yearFilter);
    if (languageFilter !== 'All') params.set('language', languageFilter);
    if (nextSort !== 'Relevance') params.set('sort', nextSort);
    if (page > 1) params.set('page', String(page));
    const search = params.toString();
    return search ? `/search?${search}` : '/search';
  };
  const goToPage = (page: number) => {
    navigate(buildPath(page));
  };
  const applyFilters = (nextSort = sortBy) => {
    navigate(buildPath(1, activeTab, nextSort));
  };
  const resetFilters = () => {
    setGenreSlug('');
    setStatus('All');
    setChaptersFilter('Any');
    setRatingFilter('All');
    setYearFilter('All');
    setLanguageFilter('All');
    setSortBy('Relevance');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (activeTab !== 'all') params.set('type', activeTab);
    const search = params.toString();
    navigate(search ? `/search?${search}` : '/search');
  };

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Search Results</h1>
          <p className={styles.pageSub}>Showing results for “{q}”</p>
        </div>

        <div className={styles.tabsRow}>
          <div className={styles.tabsList}>
            {[
              { key: 'all', label: `All ${data.pagination.total + matchingGenres.length}` },
              { key: 'novels', label: `Novels ${data.pagination.total}` },
              { key: 'genres', label: `Genres ${matchingGenres.length}` },
            ].map((tab) => (
              <button
                key={tab.key}
                className={`${styles.tab} ${tab.key === activeTab ? styles.tabActive : ''}`}
                onClick={() => navigate(buildPath(1, tab.key))}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button className={styles.saveSearchBtn} onClick={() => setSearchSaved((value) => !value)} aria-pressed={searchSaved}>
            <IconBookmark size={14} fill={searchSaved ? 'currentColor' : 'none'} /> {searchSaved ? 'Saved' : 'Save Search'}
          </button>
        </div>

        <div className={styles.resultsBar}>
          <p className={styles.resultsCount}>
            {data.pagination.total} novels found
            {data.pagination.total > 0 ? ` · ${firstResult}-${lastResult} shown` : ''}
          </p>
          <div className={styles.resultsRight}>
            <div className={styles.sortWrap}>
              <span className={styles.sortLabel}>Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  applyFilters(e.target.value);
                }}
                className={styles.sortSelect}
                aria-label="Sort options"
              >
                {sortOptions.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className={styles.viewToggle}>
              <button className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid view"><IconLayoutGrid size={15} /></button>
              <button className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('list')} aria-label="List view"><IconList size={15} /></button>
            </div>
          </div>
        </div>

        {(activeTab === 'all' || activeTab === 'genres') && matchingGenres.length > 0 && (
          <div className={styles.genreResults}>
            {matchingGenres.slice(0, activeTab === 'genres' ? matchingGenres.length : 6).map((genre) => (
              <Link key={genre.slug} to={`/category/${genre.slug}`} className={styles.genreResultCard}>
                <span>{genre.name}</span>
                <small>{genre.count} novels</small>
              </Link>
            ))}
          </div>
        )}

        {activeTab !== 'genres' && (
          <div className={styles.listView}>
            {allResults.map((novel, idx) => (
              <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.listRow}>
              <div className={styles.listCoverWrap}>
                <img src={novel.cover} alt={novel.title} className={styles.listCover} loading="lazy" />
                <div className={styles.listRankBadge}>{firstResult + idx}</div>
                <div className={styles.listCoverOverlay}>
                  <span className={styles.listGenreLabel}>{novel.title.toUpperCase()}</span>
                </div>
              </div>
              <div className={styles.listInfo}>
                <div className={styles.listTop}>
                  <span className={styles.listTitle}>{novel.title}</span>
                  {idx === 0 && <span className={styles.suggestTopBadge}>Top</span>}
                </div>
                <p className={styles.listAuthor}>by {novel.author}</p>
                <div className={styles.listTags}>
                  {novel.tags.slice(0, 4).map((tag) => <span key={tag} className={styles.listTag}>{tag}</span>)}
                </div>
                <p className={styles.listSynopsis}>{novel.synopsis}</p>
                <div className={styles.listMeta}>
                  <span className={styles.listMetaItem}>Ch. {novel.chapters}</span>
                  <span className={styles.listMetaItem}><IconStar size={11} fill="currentColor" style={{ color: 'var(--color-warning)' }} /> {novel.rating}</span>
                  <span className={styles.listMetaItem}>{novel.views} views</span>
                  <span className={styles.listMetaItem}>{novel.lastUpdate}</span>
                  <span className={`${styles.listMetaItem} ${styles.statusOngoing}`}><IconCircleCheck size={11} /> {novel.status}</span>
                </div>
                {novel.progress !== undefined && (
                  <div className={styles.listProgressContainer}>
                    <div className={styles.listProgressFill} style={{ width: `${novel.progress}%` }} />
                  </div>
                )}
              </div>
              <div className={styles.listActions}>
                {novel.currentChapter ? (
                  <button
                    className={styles.continueBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/reader/${novel.slug}/${novel.currentChapter}`);
                    }}
                  >
                    Continue Reading<br /><small>Chapter {novel.currentChapter}</small>
                  </button>
                ) : (
                  <button
                    className={styles.startBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/reader/${novel.slug}/1`);
                    }}
                  >
                    Start Reading<br /><small>Chapter 1</small>
                  </button>
                )}
                {novel.progress !== undefined && <span className={styles.progressText}>{novel.progress}%</span>}
                <button className={styles.bookmarkBtn} onClick={(e) => { e.preventDefault(); setSearchSaved(true); }} aria-label="Bookmark">
                  <IconBookmark size={15} fill={searchSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </Link>
            ))}
          </div>
        )}

        {activeTab !== 'genres' && (
          <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={data.pagination.page <= 1}
            onClick={() => goToPage(data.pagination.page - 1)}
            aria-label="Previous page"
          >
            <IconChevronLeft size={15} />
          </button>
          {pages.map((p, i) => (
            <button
              key={i}
              className={`${styles.pageBtn} ${p === data.pagination.page ? styles.pageBtnActive : ''}`}
              disabled={p === '...'}
              onClick={() => {
                if (typeof p !== 'number') return;
                goToPage(p);
              }}
            >
              {p}
            </button>
          ))}
          <button
            className={styles.pageBtn}
            disabled={data.pagination.page >= data.pagination.totalPages}
            onClick={() => goToPage(data.pagination.page + 1)}
            aria-label="Next page"
          >
            <IconChevronRight size={15} />
          </button>
          </div>
        )}
      </div>

      <aside className={styles.aside}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}><IconFilter size={16} /> Filters</h3>
            <button className={styles.panelReset} onClick={resetFilters}>Reset all</button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Genre</label>
            <select value={genreSlug} onChange={(e) => setGenreSlug(e.target.value)} className={styles.filterSelect} aria-label="Genre filter">
              <option value="">All</option>
              {data.genres.map((genre) => <option key={genre.slug} value={genre.slug}>{genre.name}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.filterSelect} aria-label="Status filter">
              {statusOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Chapters</label>
            <select value={chaptersFilter} onChange={(e) => setChaptersFilter(e.target.value)} className={styles.filterSelect} aria-label="Chapters filter">
              {chapterOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Rating</label>
            <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className={styles.filterSelect} aria-label="Rating filter">
              {ratingOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Year</label>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={styles.filterSelect} aria-label="Year filter">
              {yearOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Language</label>
            <select value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value)} className={styles.filterSelect} aria-label="Language filter">
              {languageOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>

          <button className={styles.applyBtn} onClick={() => applyFilters()}>
            <IconFilter size={15} /> Apply Filters
          </button>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Active Filters</h3>
            <button className={styles.panelReset} onClick={() => setShowKeywordFilter(false)}>Clear all</button>
          </div>
          {showKeywordFilter && (
            <div className={styles.activeFilter}>
              <span className={styles.activeFilterLabel}>Keyword: {q || 'All'}</span>
              <button className={styles.activeFilterRemove} onClick={() => setShowKeywordFilter(false)} aria-label="Remove filter">
                <IconX size={12} />
              </button>
            </div>
          )}
        </div>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Related Searches</h3>
          <div className={styles.relatedList}>
            {relatedSearches.map((s) => (
              <Link key={s} to={`/search?q=${encodeURIComponent(s)}`} className={styles.relatedItem}>
                <IconSearch size={13} className={styles.relatedIcon} /> {s}
              </Link>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Can't find what you're looking for?</h3>
          <p className={styles.notFoundDesc}>Try different keywords or browse categories.</p>
          <Link to="/explore" className={styles.browseBtn}>Browse Categories</Link>
        </div>
      </aside>
    </div>
  );
}
