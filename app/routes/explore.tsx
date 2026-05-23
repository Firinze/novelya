import { useState, useRef } from 'react';
import {
  IconSearch,
  IconX,
  IconStar,
  IconLayoutGrid,
  IconList,
  IconBookmark,
  IconChevronRight,
  IconTag,
  IconFilter,
  IconFlame,
  IconUser,
  IconBook,
  IconSparkles,
  IconDotsVertical,
} from '@tabler/icons-react';
import { Link } from 'react-router';
import { novels } from '~/data/novels';
import styles from './explore.module.css';

export function meta() {
  return [{ title: 'Explore — Novelya' }];
}

const genres = ['Action', 'Fantasy', 'Romance', 'Sci-Fi', 'Cultivation', 'Adventure', 'Mystery', 'System', 'Reincarnation'];
const statuses = ['Ongoing', 'Completed', 'Hiatus'];
const sortOptions = ['Popularity', 'Newest', 'Latest Update', 'Best Rating', 'Most Chapters', 'Trending Week'];

const trendingTags = [
  'Overpowered MC', 'Leveling System', 'Reincarnation', 'Weak to Strong',
  'Dungeon', 'System', 'Cultivation', 'Magic', 'Adventure', 'Isekai', 'Revenge', 'Harem',
];

const suggestions = [
  { type: 'novel', label: 'Novels', icon: IconBook },
  { type: 'author', label: 'Authors', icon: IconUser },
  { type: 'genre', label: 'Genres', icon: IconLayoutGrid },
  { type: 'tag', label: 'Tags', icon: IconTag },
  { type: 'suggestion', label: 'Suggestions', icon: IconSparkles },
];

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('Popularity');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = novels.filter((n) => {
    const matchQuery = !query || n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.author.toLowerCase().includes(query.toLowerCase());
    const matchGenre = selectedGenres.length === 0 || selectedGenres.includes(n.genre);
    const matchStatus = selectedStatuses.length === 0 || selectedStatuses.includes(n.status);
    return matchQuery && matchGenre && matchStatus;
  });

  const suggestedNovels = [
    { id: '1', title: 'Solo Leveling', genre: 'Action · Adventure · Fantasy', chapters: 179, rating: 4.8, isTop: true, cover: '/novels/solo-leveling.jpg' },
    { id: '2', title: 'The Lone Leveler', genre: 'Action · Fantasy · System', chapters: 134, rating: 4.6, isTop: false, cover: '/novels/beginning-after-end.jpg' },
    { id: '3', title: 'Leveling With The Gods', genre: 'Action · Fantasy · Reincarnation', chapters: 201, rating: 4.7, isTop: false, cover: '/novels/regressed-family.jpg' },
  ];

  const toggleGenre = (g: string) =>
    setSelectedGenres((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);
  const toggleStatus = (s: string) =>
    setSelectedStatuses((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const hasFilters = query || selectedGenres.length > 0 || selectedStatuses.length > 0;
  const resetFilters = () => { setQuery(''); setSelectedGenres([]); setSelectedStatuses([]); };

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
            <button className={styles.secondaryBtn}><IconBookmark size={16} /> Save Search</button>
            <button className={styles.secondaryBtn}><IconX size={16} /> Search History</button>
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <div className={styles.searchBox}>
            <IconSearch size={18} className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search novels, authors, genres, tags..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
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
                  <button key={type} className={`${styles.suggestCategory} ${type === 'novel' ? styles.suggestCategoryActive : ''}`}>
                    <div className={styles.suggestCategoryLeft}>
                      <Icon size={16} />
                      <span>{label}</span>
                    </div>
                    <IconChevronRight size={14} />
                  </button>
                ))}
              </div>
              <div className={styles.suggestNovels}>
                {suggestedNovels.map((n) => (
                  <Link key={n.id} to={`/novel/${n.id}`} className={styles.suggestNovel}>
                    <img src={n.cover} alt={n.title} className={styles.suggestCover} />
                    <div className={styles.suggestInfo}>
                      <div className={styles.suggestTitleRow}>
                        <span className={styles.suggestTitle}>{n.title}</span>
                        {n.isTop && <span className={styles.suggestTopBadge}>Top</span>}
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
              </div>
            </div>
          )}
        </div>

        {/* Results title */}
        <div className={styles.resultsTitleArea}>
          <h2 className={styles.resultsHeading}>Results for "{query || 'All Novels'}"</h2>
          <span className={styles.resultsSubHeading}>{filtered.length} results found</span>
        </div>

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
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={styles.sortSelect} aria-label="Sort">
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
            {filtered.map((novel, idx) => (
              <Link key={novel.id} to={`/novel/${novel.id}`} className={styles.gridCard}>
                <div className={styles.gridImgWrap}>
                  <img src={novel.cover} alt={novel.title} className={styles.gridCover} loading="lazy" />
                  <div className={styles.gridRankBadge}>{idx + 1}</div>
                  <button
                    className={styles.cardMenuBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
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
                  <button className={styles.gridContinueBtn} onClick={(e) => { e.preventDefault(); window.location.href = `/reader/${novel.id}/${novel.currentChapter}`; }}>
                    Continue Reading
                  </button>
                ) : (
                  <button className={styles.gridStartBtn} onClick={(e) => { e.preventDefault(); window.location.href = `/reader/${novel.id}/1`; }}>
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
            {filtered.map((novel, idx) => (
              <Link key={novel.id} to={`/novel/${novel.id}`} className={styles.listRow}>
                <span className={styles.listRank}>{idx + 1}</span>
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
                  <button className={styles.listBookmark} onClick={(e) => e.preventDefault()} aria-label="Bookmark">
                    <IconBookmark size={16} />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className={styles.pagination}>
          {[1, 2, 3, 4, 5, '...', 13].map((p, i) => (
            <button key={i} className={`${styles.pageBtn} ${p === 1 ? styles.pageBtnActive : ''}`}>
              {p}
            </button>
          ))}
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
            <select className={styles.filterSelect} aria-label="Genre filter" onChange={(e) => e.target.value !== 'All' ? setSelectedGenres([e.target.value]) : setSelectedGenres([])}>
              <option value="All">All</option>
              {genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select className={styles.filterSelect} aria-label="Status filter" onChange={(e) => e.target.value !== 'All' ? setSelectedStatuses([e.target.value]) : setSelectedStatuses([])}>
              <option value="All">All</option>
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Chapters</label>
            <select className={styles.filterSelect} aria-label="Chapters filter">
              <option>Any</option>
              <option>&lt; 100</option>
              <option>100 - 500</option>
              <option>500+</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Rating</label>
            <select className={styles.filterSelect} aria-label="Rating filter">
              <option>All</option>
              <option>4.5+</option>
              <option>4.0+</option>
              <option>3.5+</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Year</label>
            <select className={styles.filterSelect} aria-label="Year filter">
              <option>All</option>
              <option>2024</option>
              <option>2023</option>
              <option>2022</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Language</label>
            <select className={styles.filterSelect} aria-label="Language filter">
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

          <button className={styles.applyFiltersBtn}>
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
