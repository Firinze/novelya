import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  IconBookmark,
  IconChevronLeft,
  IconChevronRight,
  IconDotsVertical,
  IconLayoutGrid,
  IconList,
  IconSearch,
  IconStar,
  IconX,
} from '@tabler/icons-react';
import { orderToSort, paginationItems, type NovelOrder } from '~/lib/novel-listing';
import styles from '~/routes/explore.module.css';

type NovelCard = {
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
  rating: number;
  synopsis: string;
  lastUpdate: string;
  isNew: boolean;
  currentChapter?: number;
  progress?: number;
};

type GenreOption = {
  slug: string;
  name: string;
  count: number;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type Props = {
  title: string;
  subtitle: string;
  routePath: string;
  searchPlaceholder: string;
  defaultOrder: NovelOrder;
  search: string;
  order: NovelOrder;
  novels: NovelCard[];
  genres: GenreOption[];
  pagination: Pagination;
};

const sortOptions = ['Trending', 'Latest Update', 'Newest', 'Best Rating', 'Most Chapters', 'Title'];

export function DiscoverNovelBrowser({
  title,
  subtitle,
  routePath,
  searchPlaceholder,
  defaultOrder,
  search,
  order,
  novels,
  genres,
  pagination,
}: Props) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(search);
  const [sortBy, setSortBy] = useState(orderToSort(order));
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const pages = paginationItems(pagination.page, pagination.totalPages);
  const firstResult = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const lastResult = Math.min(pagination.total, pagination.page * pagination.limit);
  const defaultSort = orderToSort(defaultOrder);

  useEffect(() => {
    setQuery(search);
    setSortBy(orderToSort(order));
  }, [search, order]);

  const buildPath = (page = 1, nextSort = sortBy, nextQuery = query) => {
    const params = new URLSearchParams();
    const trimmedQuery = nextQuery.trim();
    if (trimmedQuery) params.set('q', trimmedQuery);
    if (nextSort !== defaultSort) params.set('sort', nextSort);
    if (page > 1) params.set('page', String(page));
    const queryString = params.toString();
    return queryString ? `${routePath}?${queryString}` : routePath;
  };

  const applyFilters = (page = 1, nextSort = sortBy) => {
    navigate(buildPath(page, nextSort));
  };

  const resetSearch = () => {
    setQuery('');
    navigate(routePath);
    inputRef.current?.focus();
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((previous) => {
      const next = new Set(previous);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>{title}</h1>
            <p className={styles.pageSubtitle}>{subtitle}</p>
          </div>
        </div>

        <div className={styles.searchWrap}>
          <div className={styles.searchBox}>
            <IconSearch size={18} className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="text"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') applyFilters(1);
              }}
              className={styles.searchInput}
              aria-label={searchPlaceholder}
            />
            <span className={styles.searchShortcut}>Enter</span>
            {query && (
              <button className={styles.clearBtn} onClick={resetSearch} aria-label="Clear search">
                <IconX size={16} />
              </button>
            )}
          </div>
        </div>

        {(query.trim() || pagination.total > 0) && (
          <div className={styles.resultsTitleArea}>
            <h2 className={styles.resultsHeading}>{query ? `Results for "${query}"` : title}</h2>
            <span className={styles.resultsSubHeading}>
              {pagination.total} results found
              {pagination.total > 0 ? ` · ${firstResult}-${lastResult} shown` : ''}
            </span>
          </div>
        )}

        <div className={styles.resultsBar}>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Card view"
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
              onChange={(event) => {
                setSortBy(event.target.value);
                applyFilters(1, event.target.value);
              }}
              className={styles.sortSelect}
              aria-label="Sort novels"
            >
              {sortOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        </div>

        {novels.length === 0 ? (
          <div className={styles.emptyState}>
            <IconSearch size={48} className={styles.emptyIcon} />
            <h2 className={styles.emptyTitle}>No novels found.</h2>
            <p className={styles.emptyDesc}>Try another title, genre or tag.</p>
            <button className={styles.resetBtn} onClick={resetSearch}>Reset Search</button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className={styles.grid}>
            {novels.map((novel, index) => (
              <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.gridCard}>
                <div className={styles.gridImgWrap}>
                  <img src={novel.cover} alt={novel.title} className={styles.gridCover} loading="lazy" />
                  <div className={styles.gridRankBadge}>{firstResult + index}</div>
                  <button
                    className={styles.cardMenuBtn}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      navigate(`/novel/${novel.slug}`);
                    }}
                    aria-label="Open novel"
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
                  <span className={styles.gridRating}><IconStar size={11} fill="currentColor" /> {novel.rating || 'N/A'}</span>
                </div>
                <button
                  className={styles.gridStartBtn}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    navigate(`/reader/${novel.slug}/${novel.currentChapter ?? 1}`);
                  }}
                >
                  Start Reading
                </button>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.listView}>
            {novels.map((novel, index) => (
              <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.listRow}>
                <span className={styles.listRank}>{firstResult + index}</span>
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
                    {novel.tags.slice(0, 3).map((tag) => <span key={tag} className={styles.listTag}>{tag}</span>)}
                  </div>
                  <div className={styles.listMeta}>
                    <span className={styles.listMetaItem}>{novel.genre}</span>
                    <span className={styles.listMetaItem}>Ch. {novel.chapters}</span>
                    <span className={styles.listMetaItem}><IconStar size={11} fill="currentColor" className={styles.starYellow} /> {novel.rating || 'N/A'}</span>
                    <span className={styles.listMetaItem}>{novel.views} views</span>
                  </div>
                </div>
                <div className={styles.listActions}>
                  <button
                    className={styles.listStartBtn}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      navigate(`/reader/${novel.slug}/${novel.currentChapter ?? 1}`);
                    }}
                  >
                    Start Reading
                  </button>
                  <button
                    className={styles.listBookmark}
                    onClick={(event) => {
                      event.preventDefault();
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

        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={pagination.page <= 1}
            onClick={() => applyFilters(pagination.page - 1)}
            aria-label="Previous page"
          >
            <IconChevronLeft size={15} />
          </button>
          {pages.map((pageItem, index) => (
            <button
              key={index}
              className={`${styles.pageBtn} ${pageItem === pagination.page ? styles.pageBtnActive : ''}`}
              disabled={pageItem === '...'}
              onClick={() => typeof pageItem === 'number' && applyFilters(pageItem)}
            >
              {pageItem}
            </button>
          ))}
          <button
            className={styles.pageBtn}
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => applyFilters(pagination.page + 1)}
            aria-label="Next page"
          >
            <IconChevronRight size={15} />
          </button>
        </div>
      </div>

      <aside className={styles.aside}>
        <div className={styles.trendingTagsPanel}>
          <h3 className={styles.panelTitle}>Genres</h3>
          <div className={styles.tagCloud}>
            {genres.slice(0, 16).map((genre) => (
              <Link key={genre.slug} to={`/category/${genre.slug}`} className={styles.tagChip}>
                {genre.name}
              </Link>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
