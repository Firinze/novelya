import { useEffect, useState } from 'react';
import { Link, useLoaderData, useNavigate, useParams } from 'react-router';
import {
  IconBook,
  IconCheck,
  IconStar,
  IconClock,
  IconHistory,
  IconSearch,
  IconChevronDown,
  IconChevronRight,
  IconLayoutGrid,
  IconList,
  IconPlus,
} from '@tabler/icons-react';
import styles from './library.module.css';
import { getLibraryData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Library — Novelya' }];
}

type LibrarySubTab = 'All' | 'Reading' | 'Completed' | 'Favorites' | 'Planned' | 'Dropped' | 'History';

const libraryTabBySlug: Record<string, LibrarySubTab> = {
  reading: 'Reading',
  completed: 'Completed',
  favorites: 'Favorites',
  planned: 'Planned',
  dropped: 'Dropped',
  history: 'History',
};

const librarySlugByTab: Record<LibrarySubTab, string> = {
  All: '',
  Reading: 'reading',
  Completed: 'completed',
  Favorites: 'favorites',
  Planned: 'planned',
  Dropped: 'dropped',
  History: 'history',
};

export async function loader({ params, request }: { params: { tab?: string }; request: Request }) {
  return getLibraryData(request, params.tab);
}


export default function LibraryPage() {
  const data = useLoaderData<typeof loader>();
  const { tab } = useParams();
  const navigate = useNavigate();
  const [activeSubTab, setActiveSubTab] = useState<LibrarySubTab>(tab ? libraryTabBySlug[tab] ?? 'All' : 'All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('Recently Updated');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [collections, setCollections] = useState<Array<{ id?: string; name: string; slug?: string; count: number }>>(data.collections);

  useEffect(() => {
    setActiveSubTab(tab ? libraryTabBySlug[tab] ?? 'All' : 'All');
  }, [tab]);

  const goToTab = (nextTab: LibrarySubTab) => {
    setActiveSubTab(nextTab);
    const slug = librarySlugByTab[nextTab];
    navigate(slug ? `/library/${slug}` : '/library');
  };

  const stats = [
    { label: 'Total Novels', value: String(data.stats.totalNovels), sub: 'Across all shelves', color: '#7C4DFF', icon: IconBook },
    { label: 'Currently Reading', value: String(data.stats.reading), sub: 'In progress', color: '#4DA3FF', icon: IconBook },
    { label: 'Completed', value: String(data.stats.completed), sub: 'Stories finished', color: '#32D583', icon: IconCheck },
    { label: 'Favorites', value: String(data.stats.favorites), sub: 'Marked stories', color: '#FFB547', icon: IconStar },
    { label: 'Read Time', value: data.stats.readTimeLabel, sub: 'Total time spent', color: '#9B6BFF', icon: IconClock },
  ];

  const currentlyReading = data.allItems.filter((item) => item.libraryStatus === 'reading');
  const completed = data.allItems.filter((item) => item.libraryStatus === 'completed');
  const planned = data.allItems.filter((item) => item.libraryStatus === 'planned');
  const continueReading = currentlyReading.slice(0, 4);
  const recentlyCompleted = completed.slice(0, 4);
  const recentlyAdded = data.items.slice(0, 4);
  const genreStats = Object.entries(
    data.allItems.reduce<Record<string, number>>((acc, item) => {
      for (const genre of item.genres.length > 0 ? item.genres : [item.genre]) {
        acc[genre] = (acc[genre] ?? 0) + 1;
      }
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count], index) => ({
      name,
      hours: `${count} novels`,
      color: ['#7C4DFF', '#4DA3FF', '#32D583', '#9CA7BF'][index] ?? '#9CA7BF',
    }));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Main Column */}
        <div className={styles.mainCol}>
          {/* Header */}
          <div className={styles.headerBlock}>
            <div>
              <h1 className={styles.titleText}>
                Library <span className={styles.titleIcon}>📚</span>
              </h1>
              <p className={styles.subtitleText}>Your personal collection of stories</p>
            </div>
          </div>

          {/* Sub Navigation Tabs & Controls */}
          <div className={styles.controlsRow}>
            <div className={styles.subTabs} role="tablist">
              {(['All', 'Reading', 'Completed', 'Favorites', 'Planned', 'Dropped', 'History'] as LibrarySubTab[]).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeSubTab === tab}
                  className={`${styles.subTab} ${activeSubTab === tab ? styles.subTabActive : ''}`}
                  onClick={() => goToTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className={styles.controlsRight}>
              <div className={styles.searchBox}>
                <IconSearch size={15} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search library..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                  aria-label="Search library"
                />
              </div>

              <button className={styles.filterBtn} onClick={() => setShowFilters((value) => !value)} aria-pressed={showFilters}>
                <IconList size={16} />
                <span>{showFilters ? 'Hide Filters' : 'Filter'}</span>
              </button>

              {showFilters && (
                <div className={styles.sortWrapper}>
                  <select
                    value={activeSubTab}
                    onChange={(e) => goToTab(e.target.value as LibrarySubTab)}
                    className={styles.sortSelect}
                    aria-label="Shelf filter"
                  >
                    {(['All', 'Reading', 'Completed', 'Favorites', 'Planned', 'Dropped', 'History'] as LibrarySubTab[]).map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                  <IconChevronDown size={14} className={styles.sortChevron} />
                </div>
              )}

              <div className={styles.sortWrapper}>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={styles.sortSelect}
                  aria-label="Sort"
                >
                  <option>Recently Updated</option>
                  <option>Title A-Z</option>
                  <option>Rating</option>
                </select>
                <IconChevronDown size={14} className={styles.sortChevron} />
              </div>

              <div className={styles.viewToggle}>
                <button
                  className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                >
                  <IconLayoutGrid size={15} />
                </button>
                <button
                  className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                >
                  <IconList size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className={styles.statsGrid}>
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statIconBox} style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                    <Icon size={20} />
                  </div>
                  <div className={styles.statInfo}>
                    <span className={styles.statNum}>{stat.value}</span>
                    <span className={styles.statLabel}>{stat.label}</span>
                    <span className={styles.statSub}>{stat.sub}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filtered tab view — shown when a specific tab is active */}
          {activeSubTab !== 'All' ? (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>
                  {activeSubTab} <span className={styles.sectionCount}>{data.items.length}</span>
                </h2>
                {data.items.length === 0 && (
                  <span className={styles.emptyHint}>Nothing here yet</span>
                )}
              </div>

              {data.items.length === 0 ? (
                <div className={styles.emptyState}>
                  <p className={styles.emptyTitle}>Your {activeSubTab.toLowerCase()} shelf is empty</p>
                  <p className={styles.emptySub}>Start exploring and add novels to this shelf.</p>
                  <Link to="/explore" className={styles.emptyExploreBtn}>Explore Novels</Link>
                </div>
              ) : viewMode === 'list' ? (
                <div className={styles.filteredListView}>
                  {data.items.filter((novel) =>
                    searchQuery ? novel.title.toLowerCase().includes(searchQuery.toLowerCase()) : true
                  ).map((novel) => (
                    <div key={novel.id} className={styles.listRow}>
                      <Link to={`/novel/${novel.slug}`} className={styles.listCoverWrap}>
                        {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.listCoverImg} />}
                      </Link>
                      <div className={styles.listRowInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.listRowTitle}>{novel.title}</Link>
                        <span className={styles.listRowMeta}>{novel.author} · {novel.chapters} chapters · {novel.genre}</span>
                        <div className={styles.listRowProgress}>
                          <div className={styles.listProgressBar}>
                            <div className={styles.listProgressFill} style={{ width: `${novel.progress ?? 0}%` }} />
                          </div>
                          <span className={styles.listProgressLabel}>Ch. {novel.currentChapter ?? 1} · {novel.progress ?? 0}%</span>
                        </div>
                      </div>
                      <div className={styles.listRowActions}>
                        <Link
                          to={`/reader/${novel.slug}/${novel.currentChapter ?? 1}`}
                          className={styles.listReadBtn}
                        >
                          Continue
                        </Link>
                        <span className={styles.listRowDate}>{novel.lastUpdate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.filteredGrid}>
                  {data.items.filter((novel) =>
                    searchQuery ? novel.title.toLowerCase().includes(searchQuery.toLowerCase()) : true
                  ).map((novel) => (
                    <div key={novel.id} className={styles.gridCard}>
                      <div className={styles.gridCoverWrap}>
                        <Link to={`/novel/${novel.slug}`}>
                          {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.gridCover} />}
                        </Link>
                        {novel.libraryStatus === 'completed' && (
                          <div className={styles.checkmarkBadge}>
                            <IconCheck size={10} className={styles.checkTick} />
                          </div>
                        )}
                        {novel.progress !== undefined && novel.progress > 0 && novel.libraryStatus !== 'completed' && (
                          <span className={styles.progressBadge}>{novel.progress}%</span>
                        )}
                      </div>
                      <div className={styles.gridInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.gridTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.gridChapter}>Ch. {novel.currentChapter ?? novel.chapters}</span>
                        <span className={styles.gridSubText}>{novel.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Currently Reading Slider */}
              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    Currently Reading <span className={styles.sectionCount}>{currentlyReading.length}</span>
                  </h2>
                  <Link to="/library/reading" className={styles.viewAllLink}>
                    View all
                  </Link>
                </div>

                <div className={styles.currentlyReadingGrid}>
                  {currentlyReading.map((novel) => (
                    <div key={novel.id} className={styles.carouselCard}>
                      <div className={styles.carouselCoverWrap}>
                        <Link to={`/novel/${novel.slug}`}>
                          <img src={novel.cover} alt={novel.title} className={styles.carouselCover} />
                        </Link>
                        <span className={styles.progressBadge}>{novel.progress}%</span>
                      </div>
                      <div className={styles.carouselInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.carouselTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.carouselChapter}>Ch. {novel.currentChapter ?? 1}</span>
                        <span className={styles.carouselUpdate}>{novel.lastUpdate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Completed grid */}
              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    Completed <span className={styles.sectionCount}>{completed.length}</span>
                  </h2>
                  <Link to="/library/completed" className={styles.viewAllLink}>
                    View all
                  </Link>
                </div>
                <div className={styles.completedGrid}>
                  {completed.map((novel) => (
                    <div key={novel.id} className={styles.gridCard}>
                      <div className={styles.gridCoverWrap}>
                        <Link to={`/novel/${novel.slug}`}>
                          <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                        </Link>
                        <div className={styles.checkmarkBadge}>
                          <IconCheck size={10} className={styles.checkTick} />
                        </div>
                      </div>
                      <div className={styles.gridInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.gridTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.gridChapter}>Ch. {novel.currentChapter ?? novel.chapters}</span>
                        <span className={styles.gridSubText}>{novel.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Planned grid */}
              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    Planned <span className={styles.sectionCount}>{planned.length}</span>
                  </h2>
                  <Link to="/library/planned" className={styles.viewAllLink}>
                    View all
                  </Link>
                </div>
                <div className={styles.completedGrid}>
                  {planned.map((novel) => (
                    <div key={novel.id} className={styles.gridCard}>
                      <div className={styles.gridCoverWrap}>
                        <Link to={`/novel/${novel.slug}`}>
                          <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                        </Link>
                      </div>
                      <div className={styles.gridInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.gridTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.gridSubText}>Plan to read</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className={styles.sidebarCol}>
          {/* Reading Stats with Radial Progress */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Reading Stats</h3>
              <div className={styles.selectWrapper}>
                <select className={styles.sidebarSelect} aria-label="Reading stats period">
                  <option>All Time</option>
                  <option>This Week</option>
                  <option>This Month</option>
                </select>
                <IconChevronDown size={12} className={styles.sidebarSelectChevron} />
              </div>
            </div>

            <div className={styles.statsWheelWrapper}>
              <div className={styles.radialStats}>
                <svg className={styles.radialSvg} viewBox="0 0 36 36">
                  <path
                    className={styles.radialBg}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={styles.radialFill}
                    strokeDasharray="60, 100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.radialText}>
                  <span className={styles.wheelNum}>{data.stats.readTimeLabel}</span>
                  <span className={styles.wheelLabel}>Total Read Time</span>
                </div>
              </div>

              <div className={styles.genreStats}>
                {genreStats.map((g) => (
                  <div key={g.name} className={styles.genreRow}>
                    <div className={styles.genreLabelCell}>
                      <span className={styles.colorIndicator} style={{ backgroundColor: g.color }} />
                      <span>{g.name}</span>
                    </div>
                    <span className={styles.genreHours}>{g.hours}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Collections */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Collections</h3>
              <Link to="/library/favorites" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.collectionsList}>
              {collections.map((c) => (
                <Link key={c.name} to={`/search?q=${encodeURIComponent(c.name)}`} className={styles.collectionRow}>
                  <div className={styles.colInfo}>
                    <span className={styles.colName}>{c.name}</span>
                    <span className={styles.colCount}>{c.count} novels</span>
                  </div>
                  <IconChevronRight size={14} className={styles.arrowIcon} />
                </Link>
              ))}
              <button
                className={styles.createCollectionBtn}
                onClick={() =>
                  setCollections((items) =>
                    items.some((item) => item.name === 'New Collection')
                      ? items
                      : [...items, { name: 'New Collection', count: 0 }],
                  )
                }
              >
                <IconPlus size={14} /> Create New Collection
              </button>
            </div>
          </div>

          {/* Continue Reading List */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Continue Reading</h3>
              <Link to="/library/reading" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.listWidget}>
              {continueReading.map((c) => (
                <Link to={`/reader/${c.slug}/${c.currentChapter ?? 1}`} key={c.id} className={styles.listWidgetItem}>
                  <div className={styles.widgetMeta}>
                    <span className={styles.widgetTitle}>{c.title}</span>
                    <span className={styles.widgetProgress}>Ch. {c.currentChapter ?? 1} &middot; {c.progress ?? 0}%</span>
                  </div>
                  <div className={styles.widgetBar}>
                    <div className={styles.widgetFill} style={{ width: `${c.progress}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recently Completed */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Recently Completed</h3>
              <Link to="/library/completed" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.recentlyList}>
              {recentlyCompleted.map((r, i) => (
                <div key={i} className={styles.recentlyItem}>
                  <div className={styles.recentlyInfo}>
                    <span className={styles.recentlyTitle}>{r.title}</span>
                    <span className={styles.recentlySub}>Ch. {r.currentChapter ?? r.chapters} &middot; {r.date}</span>
                  </div>
                  <IconCheck size={14} className={styles.checkIcon} />
                </div>
              ))}
            </div>
          </div>

          {/* Recently Added */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Recently Added</h3>
              <Link to="/newly-added" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.recentlyList}>
              {recentlyAdded.map((r, i) => (
                <div key={i} className={styles.recentlyItem}>
                  <div className={styles.recentlyInfo}>
                    <span className={styles.recentlyTitle}>{r.title}</span>
                    <span className={styles.recentlySub}>Ch. {r.currentChapter ?? r.chapters} &middot; {r.date}</span>
                  </div>
                  <span className={styles.newBadgeMini}>NEW</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
