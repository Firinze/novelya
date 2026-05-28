import { useEffect, useRef, useState } from 'react';
import {
  IconSearch,
  IconX,
  IconStar,
  IconLayoutGrid,
  IconList,
  IconBookmark,
  IconChevronLeft,
  IconChevronRight,
  IconTag,
  IconFilter,
  IconFlame,
  IconBook,
  IconSparkles,
  IconDotsVertical,
} from '@tabler/icons-react';
import { Link, useLoaderData, useNavigate, useFetcher } from 'react-router';
import { getExploreData } from '~/models/novelya.server';
import styles from './explore.module.css';

export function meta() {
  return [{ title: 'Explore — Novelya' }];
}

const statuses = ['Ongoing', 'Completed', 'Hiatus'];
const sortOptions = ['Newest', 'Latest Update', 'Popularity', 'Best Rating', 'Most Chapters', 'Trending Week'];

const trendingTags = [
  'Overpowered MC', 'Leveling System', 'Reincarnation', 'Weak to Strong',
  'Dungeon', 'System', 'Cultivation', 'Magic', 'Adventure', 'Isekai', 'Revenge', 'Harem',
];

const suggestions = [
  { type: 'novel', label: 'Novels', icon: IconBook },
  { type: 'genre', label: 'Genres', icon: IconLayoutGrid },
  { type: 'tag', label: 'Tags', icon: IconTag },
  { type: 'suggestion', label: 'Suggestions', icon: IconSparkles },
] as const;

type SuggestionType = (typeof suggestions)[number]['type'];

function parsePage(value: string | null) {
  const page = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function sortToOrder(value: string | null) {
  if (value === 'Newest') return 'newest';
  if (value === 'Latest Update') return 'latest';
  if (value === 'Best Rating') return 'rating';
  if (value === 'Most Chapters') return 'chapters';
  if (value === 'Popularity' || value === 'Trending Week') return 'trending';
  return 'newest';
}

function orderToSort(value: string) {
  if (value === 'newest') return 'Newest';
  if (value === 'latest') return 'Latest Update';
  if (value === 'rating') return 'Best Rating';
  if (value === 'chapters') return 'Most Chapters';
  if (value === 'trending') return 'Popularity';
  return 'Newest';
}

function statusToDb(value: string | null) {
  if (value === 'Completed') return 'completed';
  if (value === 'Hiatus') return 'hiatus';
  if (value === 'Ongoing') return 'ongoing';
  return undefined;
}

function statusToLabel(value?: string) {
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

function chapterRangeToLabel(value?: string) {
  if (value === 'lt100') return '< 100';
  if (value === '100-500') return '100 - 500';
  if (value === '500plus') return '500+';
  return 'Any';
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

function languageToLabel(value?: string) {
  if (value === 'en') return 'English';
  if (value === 'ko') return 'Korean';
  if (value === 'zh') return 'Chinese';
  return 'All';
}

function parseYear(value: string | null) {
  const year = Number.parseInt(value ?? '', 10);
  return Number.isFinite(year) && year > 1900 ? year : undefined;
}

function paginationItems(page: number, totalPages: number) {
  if (totalPages <= 4) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const items: Array<number | string> = [1, 2, 3];
  if (totalPages > 4) items.push('...');
  items.push(totalPages);
  return items;
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const isSuggest = url.searchParams.get('suggest') === 'true';
  const search = url.searchParams.get('q') ?? '';

  if (isSuggest) {
    const { queryNovels } = (await import('~/models/novelya.server')) as any;
    const novels = await queryNovels({ search, limit: 10 });
    return Response.json({ novels });
  }

  const genreSlug = url.searchParams.get('genre') || undefined;
  const status = statusToDb(url.searchParams.get('status'));
  return getExploreData({
    search,
    genreSlug,
    status,
    chapterRange: chapterRangeToDb(url.searchParams.get('chapters')),
    ratingMin: ratingToMin(url.searchParams.get('rating')),
    year: parseYear(url.searchParams.get('year')),
    language: languageToCode(url.searchParams.get('language')),
    order: sortToOrder(url.searchParams.get('sort')),
    page: parsePage(url.searchParams.get('page')),
    limit: 20,
  });
}

export default function ExplorePage() {
  const data = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const fetcher = useFetcher<{ novels: any[] }>();
  const [query, setQuery] = useState(data.filters.search);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionType, setActiveSuggestionType] = useState<SuggestionType>('novel');
  const [showHistory, setShowHistory] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState(orderToSort(data.filters.order));
  const [selectedGenreSlug, setSelectedGenreSlug] = useState(data.filters.genreSlug);
  const [selectedStatus, setSelectedStatus] = useState(statusToLabel(data.filters.status));
  const [selectedChapters, setSelectedChapters] = useState(chapterRangeToLabel(data.filters.chapterRange));
  const [selectedRating, setSelectedRating] = useState(data.filters.ratingMin ? `${data.filters.ratingMin}+` : 'All');
  const [selectedYear, setSelectedYear] = useState(data.filters.year ? String(data.filters.year) : 'All');
  const [selectedLanguage, setSelectedLanguage] = useState(languageToLabel(data.filters.language));
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<Array<{ label: string; path: string }>>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Charger les suggestions globales
  useEffect(() => {
    if (query.trim().length >= 1) {
      fetcher.load(`/explore?suggest=true&q=${encodeURIComponent(query)}`);
    }
  }, [query]);

  const filtered = data.novels;
  const suggestedNovels = fetcher.data?.novels ?? [];
  const suggestedGenres = data.genres
    .filter((genre) => !query || genre.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 8);
  const suggestedTags = trendingTags
    .filter((tag) => !query || tag.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 8);
  const pages = paginationItems(data.pagination.page, data.pagination.totalPages);
  const firstResult = data.pagination.total === 0 ? 0 : (data.pagination.page - 1) * data.pagination.limit + 1;
  const lastResult = Math.min(data.pagination.total, data.pagination.page * data.pagination.limit);
  const hasActiveExploreFilters = Boolean(
    query.trim() ||
    selectedGenreSlug ||
    selectedStatus !== 'All' ||
    selectedChapters !== 'Any' ||
    selectedRating !== 'All' ||
    selectedYear !== 'All' ||
    selectedLanguage !== 'All',
  );

  useEffect(() => {
    try {
      setSearchHistory(JSON.parse(localStorage.getItem('novelya:explore-history') ?? '[]'));
      setSavedSearches(JSON.parse(localStorage.getItem('novelya:explore-saved') ?? '[]'));
    } catch {
      setSearchHistory([]);
      setSavedSearches([]);
    }
  }, []);

  useEffect(() => {
    setQuery(data.filters.search);
    setSortBy(orderToSort(data.filters.order));
    setSelectedGenreSlug(data.filters.genreSlug);
    setSelectedStatus(statusToLabel(data.filters.status));
    setSelectedChapters(chapterRangeToLabel(data.filters.chapterRange));
    setSelectedRating(data.filters.ratingMin ? `${data.filters.ratingMin}+` : 'All');
    setSelectedYear(data.filters.year ? String(data.filters.year) : 'All');
    setSelectedLanguage(languageToLabel(data.filters.language));
  }, [
    data.filters.search,
    data.filters.order,
    data.filters.genreSlug,
    data.filters.status,
    data.filters.chapterRange,
    data.filters.ratingMin,
    data.filters.year,
    data.filters.language,
  ]);

  const toggleBookmark = (id: string) =>
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const buildExplorePath = (page = 1, nextSort = sortBy) => {
    const params = new URLSearchParams();
    const trimmedQuery = query.trim();
    if (trimmedQuery) params.set('q', trimmedQuery);
    if (selectedGenreSlug) params.set('genre', selectedGenreSlug);
    if (selectedStatus !== 'All') params.set('status', selectedStatus);
    if (selectedChapters !== 'Any') params.set('chapters', selectedChapters);
    if (selectedRating !== 'All') params.set('rating', selectedRating);
    if (selectedYear !== 'All') params.set('year', selectedYear);
    if (selectedLanguage !== 'All') params.set('language', selectedLanguage);
    if (nextSort !== 'Newest') params.set('sort', nextSort);
    if (page > 1) params.set('page', String(page));
    const search = params.toString();
    return search ? `/explore?${search}` : '/explore';
  };

  const rememberSearch = () => {
    const label = query.trim();
    if (!label) return;
    const next = [label, ...searchHistory.filter((item) => item.toLowerCase() !== label.toLowerCase())].slice(0, 8);
    setSearchHistory(next);
    localStorage.setItem('novelya:explore-history', JSON.stringify(next));
  };

  const applyFilters = (page = 1, nextSort = sortBy) => {
    const path = buildExplorePath(page, nextSort);
    rememberSearch();
    navigate(path);
  };

  const currentSavedPath = buildExplorePath(1);
  const currentSaved = savedSearches.some((item) => item.path === currentSavedPath);
  const toggleSavedSearch = () => {
    const genreName = data.genres.find((genre) => genre.slug === selectedGenreSlug)?.name;
    const label = query.trim() || genreName || (selectedStatus !== 'All' ? selectedStatus : '') || 'All Novels';
    const next = currentSaved
      ? savedSearches.filter((item) => item.path !== currentSavedPath)
      : [{ label, path: currentSavedPath }, ...savedSearches.filter((item) => item.path !== currentSavedPath)].slice(0, 8);
    setSavedSearches(next);
    localStorage.setItem('novelya:explore-saved', JSON.stringify(next));
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedGenreSlug('');
    setSelectedStatus('All');
    setSelectedChapters('Any');
    setSelectedRating('All');
    setSelectedYear('All');
    setSelectedLanguage('All');
    setSortBy('Newest');
    navigate('/explore');
  };

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>Explore</h1>
            <p className={styles.pageSubtitle}>Find your next favorite novel ✨</p>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.secondaryBtn} onClick={toggleSavedSearch} aria-pressed={currentSaved}>
              <IconBookmark size={16} /> {currentSaved ? 'Search Saved' : 'Save Search'}
            </button>
            <button className={styles.secondaryBtn} onClick={() => setShowHistory((value) => !value)} aria-expanded={showHistory}>
              <IconX size={16} /> Search History
            </button>
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <div className={styles.searchBox}>
            <IconSearch size={18} className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search novels, genres, tags..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowSuggestions(false);
                  applyFilters(1);
                }
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className={styles.searchInput}
              aria-label="Search"
            />
            <span className={styles.searchShortcut}>⌘K</span>
            {query && (
              <button className={styles.clearBtn} onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Clear">
                <IconX size={16} />
              </button>
            )}
          </div>

          {/* Suggestions popover */}
          {showSuggestions && query && (
            <div className={styles.suggestions} onMouseDown={(e) => e.preventDefault()}>
              <div className={styles.suggestCategories}>
                {suggestions.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    className={`${styles.suggestCategory} ${type === activeSuggestionType ? styles.suggestCategoryActive : ''}`}
                    onClick={() => setActiveSuggestionType(type)}
                  >
                    <div className={styles.suggestCategoryLeft}>
                      <Icon size={16} />
                      <span>{label}</span>
                    </div>
                    <IconChevronRight size={14} />
                  </button>
                ))}
              </div>
              <div className={styles.suggestNovels}>
                {activeSuggestionType === 'novel' && (
                  <>
                    {suggestedNovels.map((n, index) => (
                      <Link key={n.id} to={`/novel/${n.slug}`} className={styles.suggestNovel}>
                        <img src={n.cover} alt={n.title} className={styles.suggestCover} />
                        <div className={styles.suggestInfo}>
                          <div className={styles.suggestTitleRow}>
                            <span className={styles.suggestTitle}>{n.title}</span>
                            {index === 0 && <span className={styles.suggestTopBadge}>Top</span>}
                          </div>
                          <p className={styles.suggestMeta}>
                            {n.genre}<br />Ch. {n.chapters} &middot; <IconStar size={11} fill="currentColor" className={styles.starYellow} /> {n.rating}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <Link to={`/search?q=${encodeURIComponent(query)}`} className={styles.suggestViewAll}>
                      View all results for "{query}" <IconChevronRight size={14} />
                    </Link>
                  </>
                )}

                {activeSuggestionType === 'genre' && (
                  <>
                    {suggestedGenres.map((genre) => (
                      <Link key={genre.slug} to={`/explore?genre=${encodeURIComponent(genre.slug)}`} className={styles.suggestViewAll}>
                        {genre.name} <span>{genre.count} novels</span>
                      </Link>
                    ))}
                    {suggestedGenres.length === 0 && <span className={styles.suggestEmpty}>No matching genres</span>}
                  </>
                )}

                {activeSuggestionType === 'tag' && (
                  <>
                    {suggestedTags.map((tag) => (
                      <Link key={tag} to={`/explore?q=${encodeURIComponent(tag)}`} className={styles.suggestViewAll}>
                        {tag} <IconChevronRight size={14} />
                      </Link>
                    ))}
                    {suggestedTags.length === 0 && <span className={styles.suggestEmpty}>No matching tags</span>}
                  </>
                )}

                {activeSuggestionType === 'suggestion' && (
                  <>
                    {trendingTags.slice(0, 8).map((tag) => (
                      <Link key={tag} to={`/explore?q=${encodeURIComponent(tag)}`} className={styles.suggestViewAll}>
                        {tag} <IconChevronRight size={14} />
                      </Link>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}

          {showHistory && !showSuggestions && (
            <div className={styles.suggestions}>
              <div className={styles.suggestNovels}>
                {savedSearches.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={styles.suggestViewAll}
                    onClick={() => setShowHistory(false)}
                  >
                    Saved: {item.label} <IconChevronRight size={14} />
                  </Link>
                ))}
                {searchHistory.map((term) => (
                  <Link
                    key={term}
                    to={`/explore?q=${encodeURIComponent(term)}`}
                    className={styles.suggestViewAll}
                    onClick={() => setShowHistory(false)}
                  >
                    {term} <IconChevronRight size={14} />
                  </Link>
                ))}
                {savedSearches.length === 0 && searchHistory.length === 0 && (
                  <span className={styles.suggestViewAll}>No recent searches</span>
                )}
              </div>
            </div>
          )}
        </div>

        {hasActiveExploreFilters && (
          <div className={styles.resultsTitleArea}>
            <h2 className={styles.resultsHeading}>{query ? `Results for "${query}"` : 'Filtered Novels'}</h2>
            <span className={styles.resultsSubHeading}>
              {data.pagination.total} results found
              {data.pagination.total > 0 ? ` · ${firstResult}-${lastResult} shown` : ''}
            </span>
          </div>
        )}

        {/* Results Header Toolbar */}
        <div className={styles.resultsBar}>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <IconLayoutGrid size={16} />
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <IconList size={16} />
            </button>
          </div>
          <div className={styles.sortWrap}>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                applyFilters(1, e.target.value);
              }}
              className={styles.sortSelect}
              aria-label="Sort"
            >
              {sortOptions.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>

        {/* Results grid/list */}
        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <IconSearch size={48} className={styles.emptyIcon} />
            <h2 className={styles.emptyTitle}>No novels found.</h2>
            <p className={styles.emptyDesc}>Try a different title, genre or tag.</p>
            <button className={styles.resetBtn} onClick={resetFilters}>Reset Filters</button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className={styles.grid}>
            {filtered.map((novel: any, idx: number) => (
              <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.gridCard}>
                <div className={styles.gridImgWrap}>
                  <img src={novel.cover} alt={novel.title} className={styles.gridCover} loading="lazy" />
                  <div className={styles.gridRankBadge}>{firstResult + idx}</div>
                  <button
                    className={styles.cardMenuBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/novel/${novel.slug}`);
                    }}
                    aria-label="More actions"
                  >
                    <IconDotsVertical size={14} />
                  </button>
                  <div className={styles.gridOverlay}>
                    <span className={styles.gridGenre}>{novel.genre}</span>
                  </div>
                </div>
                <p className={styles.gridTitle}>{novel.title}</p>
                <div className={styles.gridMeta}>
                  <span className={styles.gridChapters}>Ch. {novel.chapters}</span>
                  <span className={styles.gridRating}><IconStar size={11} fill="currentColor" /> {novel.rating}</span>
                </div>
                {novel.currentChapter ? (
                  <button
                    className={styles.gridContinueBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/reader/${novel.slug}/${novel.currentChapter}`);
                    }}
                  >
                    Continue Reading
                  </button>
                ) : (
                  <button
                    className={styles.gridStartBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/reader/${novel.slug}/1`);
                    }}
                  >
                    Start Reading
                  </button>
                )}
                {novel.progress !== undefined && (
                  <div className={styles.gridProgress}>
                    <div className={styles.gridProgressFill} style={{ width: `${novel.progress}%` }} />
                  </div>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.listView}>
            {filtered.map((novel: any, idx: number) => (
              <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.listRow}>
                <span className={styles.listRank}>{firstResult + idx}</span>
                <img src={novel.cover} alt={novel.title} className={styles.listCover} loading="lazy" />
                <div className={styles.listInfo}>
                  <div className={styles.listTop}>
                    <h3 className={styles.listTitle}>{novel.title}</h3>
                    <span className={`${styles.badge} ${novel.status === 'Completed' ? styles.badgeSuccess : novel.status === 'Hiatus' ? styles.badgeWarning : styles.badgeInfo}`}>
                      {novel.status}
                    </span>
                  </div>
                  <p className={styles.listAuthor}>{novel.author}</p>
                  <p className={styles.listSynopsis}>{novel.synopsis}</p>
                  <div className={styles.listTags}>
                    {novel.tags.slice(0, 3).map((tag: string) => <span key={tag} className={styles.listTag}>{tag}</span>)}
                  </div>
                  <div className={styles.listMeta}>
                    <span className={styles.listMetaItem}>{novel.genre}</span>
                    <span className={styles.listMetaItem}>Ch. {novel.chapters}</span>
                    <span className={styles.listMetaItem}><IconStar size={11} fill="currentColor" className={styles.starYellow} /> {novel.rating}</span>
                    <span className={styles.listMetaItem}>{novel.views} views</span>
                  </div>
                </div>
                <div className={styles.listActions}>
                  {novel.currentChapter ? (
                    <span className={styles.listContinueBtn}>Continue Reading</span>
                  ) : (
                    <span className={styles.listStartBtn}>Start Reading</span>
                  )}
                  <button
                    className={styles.listBookmark}
                    onClick={(e) => {
                      e.preventDefault();
                      toggleBookmark(novel.id);
                    }}
                    aria-label="Bookmark"
                    aria-pressed={bookmarkedIds.has(novel.id)}
                  >
                    <IconBookmark size={16} fill={bookmarkedIds.has(novel.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={data.pagination.page <= 1}
            onClick={() => applyFilters(data.pagination.page - 1)}
            aria-label="Previous page"
          >
            <IconChevronLeft size={15} />
          </button>
          {pages.map((p, i) => (
            <button
              key={i}
              className={`${styles.pageBtn} ${p === data.pagination.page ? styles.pageBtnActive : ''}`}
              disabled={p === '...'}
              onClick={() => typeof p === 'number' && applyFilters(p)}
            >
              {p}
            </button>
          ))}
          <button
            className={styles.pageBtn}
            disabled={data.pagination.page >= data.pagination.totalPages}
            onClick={() => applyFilters(data.pagination.page + 1)}
            aria-label="Next page"
          >
            <IconChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Right Panel */}
      <aside className={styles.aside}>
        <div className={styles.filterPanel}>
          <div className={styles.filterHeader}>
            <span className={styles.filterTitle}><IconFilter size={16} /> Filters</span>
            <button className={styles.filterReset} onClick={resetFilters}>Reset</button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Genre</label>
            <select
              className={styles.filterSelect}
              aria-label="Genre filter"
              value={selectedGenreSlug}
              onChange={(e) => setSelectedGenreSlug(e.target.value)}
            >
              <option value="">All</option>
              {data.genres.map((genre) => <option key={genre.slug} value={genre.slug}>{genre.name}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select
              className={styles.filterSelect}
              aria-label="Status filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All</option>
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Chapters</label>
            <select
              className={styles.filterSelect}
              aria-label="Chapters filter"
              value={selectedChapters}
              onChange={(e) => setSelectedChapters(e.target.value)}
            >
              <option>Any</option>
              <option>&lt; 100</option>
              <option>100 - 500</option>
              <option>500+</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Rating</label>
            <select
              className={styles.filterSelect}
              aria-label="Rating filter"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
            >
              <option>All</option>
              <option>4.5+</option>
              <option>4.0+</option>
              <option>3.5+</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Year</label>
            <select
              className={styles.filterSelect}
              aria-label="Year filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option>All</option>
              <option>2026</option>
              <option>2025</option>
              <option>2024</option>
              <option>2023</option>
              <option>2022</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Language</label>
            <select
              className={styles.filterSelect}
              aria-label="Language filter"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              <option>All</option>
              <option>English</option>
              <option>Korean</option>
              <option>Chinese</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sort by</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={styles.filterSelect} aria-label="Sort by filter">
              {sortOptions.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <button className={styles.applyFiltersBtn} onClick={() => applyFilters(1)}>
            <IconFilter size={16} /> Apply Filters
          </button>
        </div>

        <div className={styles.trendingTagsPanel}>
          <h3 className={styles.panelTitle}>
            <IconFlame size={16} className={styles.panelTitleIcon} /> Trending Tags
          </h3>
          <div className={styles.tagCloud}>
            {trendingTags.map((tag) => (
              <Link key={tag} to={`/search?q=${encodeURIComponent(tag)}`} className={styles.tagChip}>{tag}</Link>
            ))}
          </div>
          <Link to="/explore" className={styles.viewAllTags}>View all tags <IconChevronRight size={12} /></Link>
        </div>
      </aside>
    </div>
  );
}

