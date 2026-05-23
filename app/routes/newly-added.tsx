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
  IconBook,
  IconFileText,
  IconUsers,
  IconTrendingUp,
  IconCrown,
  IconUserPlus,
  IconStar,
  IconEye,
} from '@tabler/icons-react';
import { Link } from 'react-router';
import styles from './newly-added.module.css';

export function meta() {
  return [{ title: 'Newly Added — Novelya' }];
}

const tabs = ['All', 'Today', 'This Week', 'This Month'];
const sortOptions = ['Newest First', 'Most Popular', 'Most Rating'];

const newlyAddedList = [
  {
    id: '1',
    title: 'Eclipse of the Void Emperor',
    chapterNum: 1,
    timeAgo: '2 hours ago',
    tags: ['Fantasy', 'Action'],
    cover: '/novels/solo-leveling.jpg',
    views: '12.3K',
    rating: 4.8,
  },
  {
    id: '2',
    title: 'Chronicles of the Frostborn',
    chapterNum: 1,
    timeAgo: '3 hours ago',
    tags: ['Adventure', 'Fantasy'],
    cover: '/novels/beginning-after-end.jpg',
    views: '8.7K',
    rating: 4.7,
  },
  {
    id: '3',
    title: 'System: Infinite Loading',
    chapterNum: 1,
    timeAgo: '4 hours ago',
    tags: ['System', 'Comedy'],
    cover: '/novels/regressed-family.jpg',
    views: '15.6K',
    rating: 4.6,
  },
  {
    id: '4',
    title: 'The Villainess Rewrites Fate',
    chapterNum: 1,
    timeAgo: '5 hours ago',
    tags: ['Romance', 'Fantasy'],
    cover: '/novels/omniscient-reader.jpg',
    views: '9.2K',
    rating: 4.9,
  },
  {
    id: '5',
    title: 'Return of the Boundless Sage',
    chapterNum: 1,
    timeAgo: '6 hours ago',
    tags: ['Cultivation', 'Reincarnation'],
    cover: '/novels/northern-blade.jpg',
    views: '18.4K',
    rating: 4.8,
  },
  {
    id: '6',
    title: "Starfall: Humanity's Last Stand",
    chapterNum: 1,
    timeAgo: '7 hours ago',
    tags: ['Sci-Fi', 'Action'],
    cover: '/novels/iron-blooded-sword.jpg',
    views: '11.1K',
    rating: 4.5,
  },
  {
    id: '7',
    title: 'Divine Heir of the Forgotten Clan',
    chapterNum: 1,
    timeAgo: '8 hours ago',
    tags: ['Cultivation', 'Fantasy'],
    cover: '/novels/northern-blade.jpg',
    views: '13.7K',
    rating: 4.7,
  },
  {
    id: '8',
    title: 'Shadow Sect Survivor',
    chapterNum: 1,
    timeAgo: '9 hours ago',
    tags: ['Wuxia', 'Adventure'],
    cover: '/novels/iron-blooded-sword.jpg',
    views: '7.8K',
    rating: 4.6,
  },
  {
    id: '9',
    title: 'AI Companion in Another World',
    chapterNum: 1,
    timeAgo: '10 hours ago',
    tags: ['Sci-Fi', 'Isekai'],
    cover: '/novels/solo-leveling.jpg',
    views: '10.2K',
    rating: 4.5,
  },
  {
    id: '10',
    title: 'The Beginning After The End 2.0',
    chapterNum: 1,
    timeAgo: '11 hours ago',
    tags: ['Fantasy', 'Adventure'],
    cover: '/novels/beginning-after-end.jpg',
    views: '22.1K',
    rating: 4.9,
  },
  {
    id: '11',
    title: 'Bloodline of the Ancient Dragon',
    chapterNum: 1,
    timeAgo: '12 hours ago',
    tags: ['Fantasy', 'Action'],
    cover: '/novels/regressed-family.jpg',
    views: '14.3K',
    rating: 4.8,
  },
  {
    id: '12',
    title: 'Reboot: The World After Game Over',
    chapterNum: 1,
    timeAgo: '13 hours ago',
    tags: ['System', 'Adventure'],
    cover: '/novels/omniscient-reader.jpg',
    views: '9.6K',
    rating: 4.6,
  },
];

export default function NewlyAddedPage() {
  const [activeTab, setActiveTab] = useState('This Week');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('Newest First');

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Newly Added</h1>
            <span className={styles.titleBadge}>NEW</span>
          </div>
          <p className={styles.pageSub}>
            Fresh stories, just added to Novelya. Be the first to dive in!
          </p>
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

        {/* volume count text */}
        <p className={styles.volumeCount}>128 newly added novels this week</p>

        {/* Grid or List View */}
        <div className={viewMode === 'grid' ? styles.grid : styles.list}>
          {newlyAddedList.map((novel) => (
            <div key={novel.id} className={viewMode === 'grid' ? styles.novelCard : styles.listCard}>
              <div className={styles.coverWrap}>
                <Link to={`/novel/${novel.id}`}>
                  <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
                </Link>
                <span className={styles.newBadge}>NEW</span>
                <button className={styles.bookmarkIconBtn} aria-label="Bookmark">
                  <IconBookmark size={15} />
                </button>
              </div>
              <div className={styles.info}>
                <Link to={`/novel/${novel.id}`} className={styles.title}>
                  {novel.title}
                </Link>
                <p className={styles.chapterNum}>Ch. {novel.chapterNum}</p>
                <div className={styles.genreTags}>
                  {novel.tags.map((tag) => (
                    <span key={tag} className={styles.tagBadge}>
                      {tag}
                    </span>
                  ))}
                </div>
                <p className={styles.timeAgo}>{novel.timeAgo}</p>
                {/* Stats footer in grid card */}
                <div className={styles.cardStats}>
                  <span className={styles.statItem}>
                    <IconEye size={12} className={styles.statIcon} />
                    {novel.views}
                  </span>
                  <span className={styles.statItem}>
                    <IconStar size={12} className={styles.starIcon} fill="currentColor" />
                    {novel.rating}
                  </span>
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
          {[1, 2, 3, 4, 5, '...', 11].map((p, idx) => (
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
              <IconFilter size={16} /> Filters
            </span>
            <button className={styles.panelReset}>Reset all</button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Time Period</label>
            <div className={styles.filterSelectRow}>
              <span>This Week</span>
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

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sort by</label>
            <div className={styles.filterSelectRow}>
              <span>Newest First</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <button className={styles.applyFiltersBtn}>
            <IconFilter size={15} /> Apply Filters
          </button>
        </div>

        {/* This Week's Additions */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>This Week's Additions</span>
            <Link to="#" className={styles.viewAllLink}>
              View all
            </Link>
          </div>
          <div className={styles.statsPanelList}>
            <div className={styles.statPanelRow}>
              <div className={styles.statPanelIconBox}>
                <IconBook size={18} />
              </div>
              <div className={styles.statPanelInfo}>
                <span className={styles.statPanelNum}>128</span>
                <span className={styles.statPanelLabel}>New Novels</span>
              </div>
            </div>
            <div className={styles.statPanelRow}>
              <div className={styles.statPanelIconBox}>
                <IconFileText size={18} />
              </div>
              <div className={styles.statPanelInfo}>
                <span className={styles.statPanelNum}>12.4K</span>
                <span className={styles.statPanelLabel}>New Chapters</span>
              </div>
            </div>
            <div className={styles.statPanelRow}>
              <div className={styles.statPanelIconBox}>
                <IconUsers size={18} />
              </div>
              <div className={styles.statPanelInfo}>
                <span className={styles.statPanelNum}>35</span>
                <span className={styles.statPanelLabel}>New Authors</span>
              </div>
            </div>
          </div>
        </div>

        {/* Explore More */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Explore More</span>
          </div>
          <div className={styles.exploreMoreList}>
            <Link to="/trending" className={styles.exploreMoreRow}>
              <div className={styles.exploreMoreLeft}>
                <div className={`${styles.exploreIconBox} ${styles.trendIconBox}`}>
                  <IconTrendingUp size={16} />
                </div>
                <span className={styles.exploreMoreText}>Trending Now</span>
              </div>
              <IconChevronRight size={16} className={styles.arrowIcon} />
            </Link>
            <Link to="/explore" className={styles.exploreMoreRow}>
              <div className={styles.exploreMoreLeft}>
                <div className={`${styles.exploreIconBox} ${styles.crownIconBox}`}>
                  <IconCrown size={16} />
                </div>
                <span className={styles.exploreMoreText}>Most Popular</span>
              </div>
              <IconChevronRight size={16} className={styles.arrowIcon} />
            </Link>
            <Link to="/explore" className={styles.exploreMoreRow}>
              <div className={styles.exploreMoreLeft}>
                <div className={`${styles.exploreIconBox} ${styles.userIconBox}`}>
                  <IconUserPlus size={16} />
                </div>
                <span className={styles.exploreMoreText}>New Authors</span>
              </div>
              <IconChevronRight size={16} className={styles.arrowIcon} />
            </Link>
          </div>
        </div>

        {/* Newsletter Stay in the Loop */}
        <div className={styles.newsletterPanel}>
          <div className={styles.newsletterContent}>
            <h3 className={styles.newsletterTitle}>Never miss a new story!</h3>
            <p className={styles.newsletterDesc}>
              Enable notifications to get alerted when new novels are added.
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
