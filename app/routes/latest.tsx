import { useState } from 'react';
import {
  IconLayoutGrid,
  IconList,
  IconBookmark,
  IconBell,
  IconChevronLeft,
  IconChevronRight,
  IconFilter,
  IconChevronDown,
  IconSparkles,
  IconClock,
} from '@tabler/icons-react';
import { Link } from 'react-router';
import styles from './latest.module.css';

export function meta() {
  return [{ title: 'Latest Updates — Novelya' }];
}

const tabs = ['All Updates', 'Today', 'Yesterday', 'This Week'];
const sortOptions = ['Latest First', 'Most Popular', 'Most Read'];

const updatesList = [
  {
    id: '1',
    title: 'Solo Leveling',
    chapterNum: 179,
    chapterTitle: "The Monarchs' Rebellion",
    timeAgo: '2 minutes ago',
    tags: ['Action', 'Adventure', 'Fantasy', 'Leveling'],
    cover: '/novels/solo-leveling.jpg',
    isTop: true,
  },
  {
    id: '2',
    title: 'The Lone Leveler',
    chapterNum: 134,
    chapterTitle: 'Clash in the Dungeon',
    timeAgo: '18 minutes ago',
    tags: ['Fantasy', 'System', 'Dungeon'],
    cover: '/novels/beginning-after-end.jpg',
  },
  {
    id: '6',
    title: 'Revenge of the Iron-Blooded Sword',
    chapterNum: 147,
    chapterTitle: 'Blood Oath',
    timeAgo: '45 minutes ago',
    tags: ['Action', 'Revenge', 'Reincarnation', 'Fantasy'],
    cover: '/novels/iron-blooded-sword.jpg',
  },
  {
    id: '5',
    title: 'I Level Up Alone',
    chapterNum: 156,
    chapterTitle: 'The Hidden Trial',
    timeAgo: '1 hour ago',
    tags: ['Action', 'Adventure', 'System', 'Leveling'],
    cover: '/novels/northern-blade.jpg',
  },
  {
    id: '4',
    title: "Omniscient Reader's Viewpoint",
    chapterNum: 195,
    chapterTitle: 'The Final Wall (Part 2)',
    timeAgo: '2 hours ago',
    tags: ['Fantasy', 'System', 'Survival'],
    cover: '/novels/omniscient-reader.jpg',
  },
  {
    id: '3',
    title: 'The Beginning After The End',
    chapterNum: 233,
    chapterTitle: 'Truth from the Past',
    timeAgo: '3 hours ago',
    tags: ['Action', 'Adventure', 'Magic', 'Reincarnation'],
    cover: '/novels/regressed-family.jpg',
  },
  {
    id: '7',
    title: 'Return of the Disaster-Class Hero',
    chapterNum: 118,
    chapterTitle: 'The Hero Awakens',
    timeAgo: '4 hours ago',
    tags: ['Reincarnation', 'Superhero', 'System'],
    cover: '/novels/iron-blooded-sword.jpg',
  },
];

const todayHighlights = [
  { id: '3', title: 'Dungeon Odyssey', badge: 'HOT', views: '2.4K', chapters: 98, cover: '/novels/regressed-family.jpg' },
  { id: '4', title: 'Supreme Magus', badge: 'NEW', views: '1.8K', chapters: 256, cover: '/novels/omniscient-reader.jpg' },
  { id: '5', title: 'Martial Peak', badge: 'HOT', views: '3.7K', chapters: 3621, cover: '/novels/northern-blade.jpg' },
];

const calendarDays = [
  { day: 'Mon', date: 28 },
  { day: 'Tue', date: 29, active: true },
  { day: 'Wed', date: 30 },
  { day: 'Thu', date: 31 },
  { day: 'Fri', date: 1 },
  { day: 'Sat', date: 2 },
  { day: 'Sun', date: 3 },
];

export default function LatestPage() {
  const [activeTab, setActiveTab] = useState('All Updates');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState('Latest First');

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Breadcrumbs */}
        <nav className={styles.breadcrumb}>
          <Link to="/explore" className={styles.breadLink}>Explore</Link>
          <span className={styles.breadSep}>&gt;</span>
          <span className={styles.breadCurrent}>Latest Updates</span>
        </nav>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Latest Updates</h1>
            <IconSparkles size={24} className={styles.titleIcon} />
          </div>
          <p className={styles.pageSub}>Stay up to date with the newest chapter releases.</p>
        </div>

        {/* Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.tabs} role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className={styles.toolbarRight}>
            <div className={styles.viewToggle}>
              <button
                className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid"
              >
                <IconLayoutGrid size={16} />
              </button>
              <button
                className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List"
              >
                <IconList size={16} />
              </button>
            </div>
            <div className={styles.sortWrapper}>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={styles.sortSelect}
                aria-label="Sort"
              >
                {sortOptions.map((o) => <option key={o} value={o}>{`Sort by: ${o}`}</option>)}
              </select>
              <IconChevronDown size={14} className={styles.sortChevron} />
            </div>
          </div>
        </div>

        {/* Updates List */}
        <div className={`${styles.updatesList} ${viewMode === 'grid' ? styles.updatesListGrid : ''}`}>
          {updatesList.map((item) => (
            <div key={item.id} className={viewMode === 'grid' ? styles.gridCard : styles.updateRow}>
              <Link to={`/novel/${item.id}`} className={styles.coverLink}>
                <img src={item.cover} alt={item.title} className={styles.cover} loading="lazy" />
              </Link>
              <div className={styles.infoCol}>
                <div className={styles.titleRowCard}>
                  <Link to={`/novel/${item.id}`} className={styles.novelTitle}>
                    {item.title}
                  </Link>
                  {item.isTop && <span className={styles.topBadge}>Top</span>}
                </div>
                <p className={styles.chapterInfo}>
                  Ch. {item.chapterNum} - {item.chapterTitle}
                </p>
                <div className={styles.tags}>
                  {item.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.actionsCol}>
                <div className={styles.timeAgoRow}>
                  <IconClock size={13} className={styles.clockIcon} />
                  <span>{item.timeAgo}</span>
                </div>
                <div className={styles.btnRow}>
                  <Link to={`/reader/${item.id}/${item.chapterNum}`} className={styles.readBtn}>
                    Read
                  </Link>
                  <button className={styles.bookmarkBtn} aria-label="Bookmark">
                    <IconBookmark size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className={styles.pagination}>
          <button className={styles.paginationBtn} aria-label="Previous page">
            <IconChevronLeft size={16} />
          </button>
          {[1, 2, 3, 4, 5, '...', 40].map((p, idx) => (
            <button
              key={idx}
              className={`${styles.paginationBtn} ${p === 1 ? styles.paginationBtnActive : ''} ${p === '...' ? styles.paginationDots : ''}`}
              disabled={p === '...'}
            >
              {p}
            </button>
          ))}
          <button className={styles.paginationBtn} aria-label="Next page">
            <IconChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Right Sidebar */}
      <aside className={styles.aside}>
        {/* Filters */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>
              <IconFilter size={16} /> Update Filters
            </span>
            <button className={styles.panelReset}>Reset</button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Time Period</label>
            <div className={styles.filterSelectRow}>
              <span>All Time</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Category</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Genre</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Language</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <button className={styles.applyFiltersBtn}>
            <IconFilter size={15} /> Apply Filters
          </button>
        </div>

        {/* Today's Highlights */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Today's Highlights</span>
            <Link to="/trending" className={styles.viewAllLink}>
              View all
            </Link>
          </div>
          <div className={styles.highlightsList}>
            {todayHighlights.map((n) => (
              <Link key={n.id} to={`/novel/${n.id}`} className={styles.highlightRow}>
                <img src={n.cover} alt={n.title} className={styles.highlightCover} />
                <div className={styles.highlightInfo}>
                  <div className={styles.highlightTitleRow}>
                    <span className={`${styles.highlightBadge} ${n.badge === 'HOT' ? styles.hotBadge : styles.newBadge}`}>
                      {n.badge}
                    </span>
                    <span className={styles.highlightTitle}>{n.title}</span>
                  </div>
                  <p className={styles.highlightMeta}>
                    Ch. {n.chapters} &middot; {n.views} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Release Calendar */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Release Calendar</span>
            <Link to="#" className={styles.viewAllLink}>
              View calendar
            </Link>
          </div>
          <div className={styles.calendar}>
            {calendarDays.map(({ day, date, active }) => (
              <div key={day} className={`${styles.calDay} ${active ? styles.calDayActive : ''}`}>
                <span className={styles.calDayName}>{day}</span>
                <span className={styles.calDayNum}>{date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Stay in the Loop */}
        <div className={styles.newsletterPanel}>
          <div className={styles.newsletterContent}>
            <h3 className={styles.newsletterTitle}>Never miss an update!</h3>
            <p className={styles.newsletterDesc}>
              Enable notifications to get instantly notified when new chapters drop.
            </p>
            <button className={styles.enableNotificationsBtn}>
              <IconBell size={16} /> Enable Notifications
            </button>
          </div>
          <div className={styles.bellDecoration}>
            <IconBell size={96} className={styles.bellDecorIcon} />
          </div>
        </div>
      </aside>
    </div>
  );
}
