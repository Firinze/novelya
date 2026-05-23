import { useState } from 'react';
import {
  IconSearch,
  IconX,
  IconStar,
  IconLayoutGrid,
  IconList,
  IconBookmark,
  IconFilter,
  IconChevronDown,
  IconCircleCheck,
} from '@tabler/icons-react';
import { Link, useSearchParams } from 'react-router';
import { novels } from '~/data/novels';
import { Badge } from '~/components/ui/badge/badge';
import styles from './search-results.module.css';

export function meta() {
  return [{ title: 'Search Results — Novelya' }];
}

const relatedSearches = [
  'solo leveling ragnarok',
  'solo leveling manhwa',
  'solo leveling novel',
  'solo leveling season 2',
  'solo leveling jinwoo',
];

const filterGroups = [
  { label: 'Genre', values: ['All', 'Action', 'Fantasy', 'Sci-Fi', 'Romance'] },
  { label: 'Status', values: ['All', 'Ongoing', 'Completed', 'Hiatus'] },
  { label: 'Chapters', values: ['Any', '< 100', '100-500', '500+'] },
  { label: 'Rating', values: ['All', '4.5+', '4.0+', '3.5+'] },
  { label: 'Year', values: ['All', '2024', '2023', '2022'] },
  { label: 'Language', values: ['All', 'English', 'Korean', 'Chinese'] },
  { label: 'Sort by', values: ['Relevance', 'Latest First', 'Most Popular', 'Best Rating'] },
];

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? 'solo leveling';
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState('Relevance');

  const results = novels.filter((n) =>
    n.title.toLowerCase().includes(q.toLowerCase()) ||
    n.genre.toLowerCase().includes(q.toLowerCase()) ||
    n.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()))
  );

  const allResults = results.length < 4 ? novels.slice(0, 5) : results;

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Search Results</h1>
          <p className={styles.pageSub}>Showing results for “{q}”</p>
        </div>

        <div className={styles.tabsRow}>
          <div className={styles.tabsList}>
            {[`All 562`, `Novels 345`, `Authors 12`, `Genres 8`, `Tags 197`].map((tab, i) => (
              <button key={i} className={`${styles.tab} ${i === 0 ? styles.tabActive : ''}`}>{tab}</button>
            ))}
          </div>
          <button className={styles.saveSearchBtn}><IconBookmark size={14} /> Save Search</button>
        </div>

        <div className={styles.resultsBar}>
          <p className={styles.resultsCount}>{allResults.length} novels found</p>
          <div className={styles.resultsRight}>
            <div className={styles.sortWrap}>
              <span className={styles.sortLabel}>Sort by</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={styles.sortSelect} aria-label="Sort options">
                {['Relevance', 'Latest First', 'Most Popular', 'Best Rating'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className={styles.viewToggle}>
              <button className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid view"><IconLayoutGrid size={15} /></button>
              <button className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('list')} aria-label="List view"><IconList size={15} /></button>
            </div>
          </div>
        </div>

        <div className={styles.listView}>
          {allResults.map((novel, idx) => (
            <Link key={novel.id} to={`/novel/${novel.id}`} className={styles.listRow}>
              <div className={styles.listCoverWrap}>
                <img src={novel.cover} alt={novel.title} className={styles.listCover} loading="lazy" />
                <div className={styles.listRankBadge}>{idx + 1}</div>
                <div className={styles.listCoverOverlay}>
                  <span className={styles.listGenreLabel}>{novel.title.toUpperCase()}</span>
                </div>
              </div>
              <div className={styles.listInfo}>
                <div className={styles.listTop}>
                  <span className={styles.listTitle}>{novel.title}</span>
                  {novel.id === '1' && <span className={styles.suggestTopBadge}>Top</span>}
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
                  <button className={styles.continueBtn} onClick={(e) => { e.preventDefault(); window.location.href = `/reader/${novel.id}/${novel.currentChapter}`; }}>
                    Continue Reading<br /><small>Chapter {novel.currentChapter}</small>
                  </button>
                ) : (
                  <button className={styles.startBtn} onClick={(e) => { e.preventDefault(); window.location.href = `/reader/${novel.id}/1`; }}>
                    Start Reading<br /><small>Chapter 1</small>
                  </button>
                )}
                {novel.progress !== undefined && <span className={styles.progressText}>{novel.progress}%</span>}
                <button className={styles.bookmarkBtn} onClick={(e) => e.preventDefault()} aria-label="Bookmark"><IconBookmark size={15} /></button>
              </div>
            </Link>
          ))}
        </div>

        <div className={styles.pagination}>
          {[1, 2, 3, 4, 5, '...', 18].map((p, i) => (
            <button key={i} className={`${styles.pageBtn} ${p === 1 ? styles.pageBtnActive : ''}`}>{p}</button>
          ))}
        </div>
      </div>

      <aside className={styles.aside}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}><IconFilter size={16} /> Filters</h3>
            <button className={styles.panelReset}>Reset all</button>
          </div>
          {filterGroups.map(({ label }) => (
            <div key={label} className={styles.filterRow}>
              <span className={styles.filterLabel}>{label}</span>
              <div className={styles.filterRowRight}>
                <span className={styles.filterVal}>All</span>
                <IconChevronDown size={14} className={styles.filterIcon} />
              </div>
            </div>
          ))}
          <button className={styles.applyBtn}><IconFilter size={15} /> Apply Filters</button>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Active Filters</h3>
            <button className={styles.panelReset}>Clear all</button>
          </div>
          <div className={styles.activeFilter}>
            <span className={styles.activeFilterLabel}>Keyword: {q}</span>
            <button className={styles.activeFilterRemove} aria-label="Remove filter"><IconX size={12} /></button>
          </div>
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
