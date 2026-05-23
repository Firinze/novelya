import { useState } from 'react';
import { Link } from 'react-router';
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

export function meta() {
  return [{ title: 'Library — Novelya' }];
}

export default function LibraryPage() {
  const [activeSubTab, setActiveSubTab] = useState<'All' | 'Reading' | 'Completed' | 'Favorites' | 'Planned' | 'Dropped'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('Recently Updated');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { label: 'Total Novels', value: '128', sub: 'Across all shelves', color: '#7C4DFF', icon: IconBook },
    { label: 'Currently Reading', value: '12', sub: 'In progress', color: '#4DA3FF', icon: IconBook },
    { label: 'Completed', value: '27', sub: 'Stories finished', color: '#32D583', icon: IconCheck },
    { label: 'Favorites', value: '18', sub: 'Marked stories', color: '#FFB547', icon: IconStar },
    { label: 'Read Time', value: '248h', sub: 'Total time spent', color: '#9B6BFF', icon: IconClock },
  ];

  const currentlyReading = [
    { id: '1', title: 'The Shadow Sovereign', chapter: 186, progress: 35, cover: '/novels/solo-leveling.jpg', updateTime: 'Updated 2m ago' },
    { id: '2', title: 'Chronicles of the Frostborn', chapter: 241, progress: 64, cover: '/novels/beginning-after-end.jpg', updateTime: 'Updated 1h ago' },
    { id: '3', title: 'Rebirth of the Valkyrie', chapter: 102, progress: 22, cover: '/novels/regressed-family.jpg', updateTime: 'Updated 3h ago' },
    { id: '4', title: 'System: Infinite Loading', chapter: 320, progress: 71, cover: '/novels/omniscient-reader.jpg', updateTime: 'Updated 5h ago' },
    { id: '5', title: 'Starfall: Humanity\'s Last Stand', chapter: 153, progress: 48, cover: '/novels/northern-blade.jpg', updateTime: 'Updated 8h ago' },
    { id: '6', title: 'Divine Heir of the Forgotten Clan', chapter: 28, progress: 15, cover: '/novels/iron-blooded-sword.jpg', updateTime: 'Updated 12h ago' },
  ];

  const completed = [
    { id: '10', title: 'The Beginning After The End', chapter: 233, cover: '/novels/beginning-after-end.jpg', date: 'Completed on May 25' },
    { id: '11', title: 'Omniscient Reader\'s Viewpoint', chapter: 551, cover: '/novels/omniscient-reader.jpg', date: 'Completed on May 18' },
    { id: '12', title: 'Lord of the Mysteries', chapter: 1432, cover: '/novels/regressed-family.jpg', date: 'Completed on May 10' },
    { id: '13', title: 'Shadow Slave', chapter: 1347, cover: '/novels/northern-blade.jpg', date: 'Completed on Apr 30' },
    { id: '14', title: 'The Legendary Moonlight Sculptor', chapter: 1734, cover: '/novels/iron-blooded-sword.jpg', date: 'Completed on Apr 20' },
    { id: '15', title: 'Trash of the Count\'s Family', chapter: 152, cover: '/novels/solo-leveling.jpg', date: 'Completed on Apr 12' },
  ];

  const planned = [
    { id: '20', title: 'Martial World', cover: '/novels/northern-blade.jpg', sub: 'Plan to read' },
    { id: '21', title: 'Supreme Magus', cover: '/novels/iron-blooded-sword.jpg', sub: 'Plan to read' },
    { id: '22', title: 'Tower of God', cover: '/novels/solo-leveling.jpg', sub: 'Plan to read' },
    { id: '23', title: 'Reverend Insanity', cover: '/novels/regressed-family.jpg', sub: 'Plan to read' },
    { id: '24', title: 'I Shall Seal the Heavens', cover: '/novels/beginning-after-end.jpg', sub: 'Plan to read' },
    { id: '25', title: 'Swallowed Star', cover: '/novels/omniscient-reader.jpg', sub: 'Plan to read' },
  ];

  // Right sidebar data
  const collections = [
    { name: 'Epic Fantasy', count: 24 },
    { name: 'System Novels', count: 18 },
    { name: 'Reincarnation Tales', count: 15 },
    { name: 'Martial Arts', count: 12 },
  ];

  const continueReading = [
    { id: '1', title: 'The Shadow Sovereign', chapter: 186, progress: 35 },
    { id: '2', title: 'Chronicles of the Frostborn', chapter: 241, progress: 48 },
    { id: '4', title: 'System: Infinite Loading', chapter: 320, progress: 71 },
  ];

  const recentlyCompleted = [
    { title: 'Lord of the Mysteries', chapter: 1432, date: 'Completed on May 10' },
    { title: 'Shadow Slave', chapter: 1347, date: 'Completed on Apr 30' },
  ];

  const recentlyAdded = [
    { title: 'The Last Commander', chapter: 1, date: 'Added 2 days ago' },
    { title: 'Abyssal Ascendant', chapter: 1, date: 'Added 3 days ago' },
  ];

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
              {['All', 'Reading', 'Completed', 'Favorites', 'Planned', 'Dropped'].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeSubTab === tab}
                  className={`${styles.subTab} ${activeSubTab === tab ? styles.subTabActive : ''}`}
                  onClick={() => setActiveSubTab(tab as any)}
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

              <button className={styles.filterBtn}>
                <IconList size={16} />
                <span>Filter</span>
              </button>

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

          {/* Currently Reading Slider */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Currently Reading <span className={styles.sectionCount}>12</span>
              </h2>
              <Link to="/library/reading" className={styles.viewAllLink}>
                View all
              </Link>
            </div>

            <div className={styles.currentlyReadingGrid}>
              {currentlyReading.map((novel) => (
                <div key={novel.id} className={styles.carouselCard}>
                  <div className={styles.carouselCoverWrap}>
                    <Link to={`/novel/${novel.id}`}>
                      <img src={novel.cover} alt={novel.title} className={styles.carouselCover} />
                    </Link>
                    <span className={styles.progressBadge}>{novel.progress}%</span>
                  </div>
                  <div className={styles.carouselInfo}>
                    <Link to={`/novel/${novel.id}`} className={styles.carouselTitle}>
                      {novel.title}
                    </Link>
                    <span className={styles.carouselChapter}>Ch. {novel.chapter}</span>
                    <span className={styles.carouselUpdate}>{novel.updateTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Completed grid */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Completed <span className={styles.sectionCount}>27</span>
              </h2>
              <Link to="/library/completed" className={styles.viewAllLink}>
                View all
              </Link>
            </div>
            <div className={styles.completedGrid}>
              {completed.map((novel) => (
                <div key={novel.id} className={styles.gridCard}>
                  <div className={styles.gridCoverWrap}>
                    <Link to={`/novel/${novel.id}`}>
                      <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                    </Link>
                    <div className={styles.checkmarkBadge}>
                      <IconCheck size={10} className={styles.checkTick} />
                    </div>
                  </div>
                  <div className={styles.gridInfo}>
                    <Link to={`/novel/${novel.id}`} className={styles.gridTitle}>
                      {novel.title}
                    </Link>
                    <span className={styles.gridChapter}>Ch. {novel.chapter}</span>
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
                Planned <span className={styles.sectionCount}>28</span>
              </h2>
              <Link to="/library/planned" className={styles.viewAllLink}>
                View all
              </Link>
            </div>
            <div className={styles.completedGrid}>
              {planned.map((novel) => (
                <div key={novel.id} className={styles.gridCard}>
                  <div className={styles.gridCoverWrap}>
                    <Link to={`/novel/${novel.id}`}>
                      <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                    </Link>
                  </div>
                  <div className={styles.gridInfo}>
                    <Link to={`/novel/${novel.id}`} className={styles.gridTitle}>
                      {novel.title}
                    </Link>
                    <span className={styles.gridSubText}>{novel.sub}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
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
                  <span className={styles.wheelNum}>248h</span>
                  <span className={styles.wheelLabel}>Total Read Time</span>
                </div>
              </div>

              <div className={styles.genreStats}>
                {[
                  { name: 'Fantasy', hours: '142h', color: '#7C4DFF' },
                  { name: 'Action', hours: '58h', color: '#4DA3FF' },
                  { name: 'Adventure', hours: '24h', color: '#32D583' },
                  { name: 'Others', hours: '24h', color: '#9CA7BF' },
                ].map((g) => (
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
              <Link to="#" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.collectionsList}>
              {collections.map((c) => (
                <div key={c.name} className={styles.collectionRow}>
                  <div className={styles.colInfo}>
                    <span className={styles.colName}>{c.name}</span>
                    <span className={styles.colCount}>{c.count} novels</span>
                  </div>
                  <IconChevronRight size={14} className={styles.arrowIcon} />
                </div>
              ))}
              <button className={styles.createCollectionBtn}>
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
                <Link to={`/reader/${c.id}/${c.chapter}`} key={c.id} className={styles.listWidgetItem}>
                  <div className={styles.widgetMeta}>
                    <span className={styles.widgetTitle}>{c.title}</span>
                    <span className={styles.widgetProgress}>Ch. {c.chapter} &middot; {c.progress}%</span>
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
                    <span className={styles.recentlySub}>Ch. {r.chapter} &middot; {r.date}</span>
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
                    <span className={styles.recentlySub}>Ch. {r.chapter} &middot; {r.date}</span>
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
