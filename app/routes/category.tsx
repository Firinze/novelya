import { useState } from 'react';
import { Link, useLoaderData, useParams } from 'react-router';
import {
  IconStar,
  IconChevronRight,
  IconFilter,
  IconBook,
  IconUsers,
  IconLayoutGrid,
  IconCrown,
  IconSword,
  IconSwords,
  IconBuildingCastle,
  IconGhost,
  IconTornado,
  IconFlame,
  IconBookmark,
  IconDotsVertical,
  IconArrowUpRight,
  IconArrowDownRight,
  IconSparkles,
} from '@tabler/icons-react';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './category.module.css';

export function meta({ params }: { params: { slug: string } }) {
  const name = params.slug.charAt(0).toUpperCase() + params.slug.slice(1);
  return [{ title: `${name} — Novelya` }];
}

const descriptions: Record<string, string> = {
  action: 'Intense battles, powerful heroes, and unstoppable momentum.',
  adventure: 'Epic journeys across worlds unknown.',
  fantasy: 'Step into worlds of magic, mythical creatures, and epic adventures. From ancient kingdoms to modern magical realms.',
  romance: 'Love stories that warm the heart.',
  'sci-fi': 'Futuristic technology and space exploration.',
  cultivation: 'Cultivate your path to immortality.',
  system: 'Game-like systems and leveling up mechanics.',
  reincarnation: 'Second chances and new lives in new worlds.',
};

const subGenres = [
  { name: 'High Fantasy', count: '1.2K', icon: IconSword },
  { name: 'Dark Fantasy', count: '842', icon: IconGhost },
  { name: 'Sword & Magic', count: '1.5K', icon: IconSwords },
  { name: 'Epical', count: '1.1K', icon: IconCrown },
  { name: 'Urban Fantasy', count: '642', icon: IconBuildingCastle },
  { name: 'Isekai', count: '1.8K', icon: IconTornado },
  { name: 'Mythical', count: '732', icon: IconFlame },
];

export async function loader({ params }: { params: { slug: string } }) {
  return getNovelsPageData({ genreSlug: params.slug, order: 'trending', limit: 48 });
}

export default function CategoryPage() {
  const data = useLoaderData<typeof loader>();
  const { slug } = useParams();
  const name = (slug ?? 'fantasy').charAt(0).toUpperCase() + (slug ?? 'fantasy').slice(1);
  const desc = descriptions[slug ?? 'fantasy'] ?? 'Discover novels in this genre.';
  const [activeTab, setActiveTab] = useState('All Novels');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  
  const allNovels = data.novels;
  const trendingInFantasy = data.novels.slice(0, 5).map((novel, index) => ({
    ...novel,
    trend: Math.max(1, 100 - index * 12),
    isUp: index < 3,
  }));

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Banner Header */}
        <div className={styles.banner}>
          <div className={styles.bannerLeft}>
            <nav className={styles.breadcrumb}>
              <Link to="/explore" className={styles.breadLink}>Explore</Link>
              <span className={styles.breadSep}>&gt;</span>
              <Link to="/explore" className={styles.breadLink}>Categories</Link>
              <span className={styles.breadSep}>&gt;</span>
              <span className={styles.breadCurrent}>{name}</span>
            </nav>
            <h1 className={styles.pageTitle}>
              {name} <IconSparkles size={24} className={styles.titleSparkle} />
            </h1>
            <p className={styles.pageDesc}>{desc}</p>
            
            <div className={styles.bannerStats}>
              <div className={styles.bannerStatItem}>
                <IconBook size={16} />
                <span className={styles.bannerStatVal}>4.2K+</span>
                <span className={styles.bannerStatLabel}>Novels</span>
              </div>
              <div className={styles.bannerStatItem}>
                <IconUsers size={16} />
                <span className={styles.bannerStatVal}>28.7K+</span>
                <span className={styles.bannerStatLabel}>Readers</span>
              </div>
              <div className={styles.bannerStatItem}>
                <IconLayoutGrid size={16} />
                <span className={styles.bannerStatVal}>125+</span>
                <span className={styles.bannerStatLabel}>Sub-genres</span>
              </div>
              <div className={styles.bannerStatItem}>
                <IconCrown size={16} />
                <span className={styles.bannerStatVal}>Top 1</span>
                <span className={styles.bannerStatLabel}>Most Popular</span>
              </div>
            </div>
          </div>
          <div className={styles.bannerRight}>
            <div className={styles.bannerCardImg} style={{ backgroundImage: 'url("/hero-character.jpg")' }} />
          </div>
        </div>

        {/* Popular Sub-genres */}
        <div className={styles.subGenresSection}>
          <div className={styles.subHeader}>
            <h2 className={styles.subTitle}>Popular Sub-genres</h2>
            <Link to="/explore" className={styles.viewAll}>View all</Link>
          </div>
          <div className={styles.subGenresRow}>
            {subGenres.map(({ name: sName, count, icon: Icon }) => (
              <Link key={sName} to={`/search?q=${encodeURIComponent(sName)}`} className={styles.subGenreCard}>
                <div className={styles.subGenreIcon}>
                  <Icon size={20} />
                </div>
                <div className={styles.subGenreInfo}>
                  <p className={styles.subGenreName}>{sName}</p>
                  <p className={styles.subGenreCount}>{count} Novels</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Tabs and Toolbar */}
        <div className={styles.tabToolbar}>
          <div className={styles.tabs}>
            {['All Novels', 'Ongoing', 'Completed', 'Hiatus'].map((tab, i) => (
              <button
                key={tab}
                className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className={styles.toolbarRight}>
            <div className={styles.sortWrap}>
              <span className={styles.sortLabel}>Sort by</span>
              <select className={styles.sortSelect} aria-label="Sort order">
                {['Popularity', 'Latest Update', 'Best Rating', 'Most Chapters'].map((o) => <option key={o}>{o}</option>)}
              </select>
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
                <IconLayoutGrid size={15} style={{ transform: 'rotate(90deg)' }} />
              </button>
            </div>
          </div>
        </div>

        <p className={styles.countText}>3,248 novels found</p>

        {/* Grid of Novels */}
        <div className={styles.grid}>
          {allNovels.map((novel, idx) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.novelCard}>
              <div className={styles.coverWrap}>
                <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
                <div className={styles.rankBadge}>{idx + 1}</div>
                <button
                  className={styles.bookmarkBtn}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setBookmarkedIds((items) => {
                      const next = new Set(items);
                      next.has(novel.id) ? next.delete(novel.id) : next.add(novel.id);
                      return next;
                    });
                  }}
                  aria-label="Bookmark"
                  aria-pressed={bookmarkedIds.has(novel.id)}
                >
                  <IconBookmark size={15} fill={bookmarkedIds.has(novel.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
              <p className={styles.novelTitle}>{novel.title}</p>
              <div className={styles.novelTags}>
                <span className={styles.novelTag}>{novel.genre}</span>
                <span className={styles.novelTag}>Dark Fantasy</span>
              </div>
              <div className={styles.novelMeta}>
                <span className={styles.novelCh}>Ch. {novel.chapters}</span>
              </div>
              <div className={styles.novelMetaBottom}>
                <span className={styles.novelRating}>
                  <IconStar size={11} fill="currentColor" /> {novel.rating}
                </span>
                <span className={styles.novelViews}>{novel.views} views</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        <div className={styles.pagination}>
          {[1, 2, 3, 4, 5, '...', 65].map((p, i) => (
            <button
              key={i}
              className={`${styles.pageBtn} ${p === currentPage ? styles.pageBtnActive : ''}`}
              disabled={p === '...'}
              onClick={() => typeof p === 'number' && setCurrentPage(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Right Sidebar */}
      <aside className={styles.aside}>
        {/* Filters */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}><IconFilter size={16} /> Filters</span>
            <button className={styles.panelReset} onClick={() => { setActiveTab('All Novels'); setCurrentPage(1); }}>
              Reset all
            </button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Chapters</label>
            <div className={styles.filterSelectRow}>
              <span>Any</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Rating</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Year</label>
            <div className={styles.filterSelectRow}>
              <span>Any</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Language</label>
            <div className={styles.filterSelectRow}>
              <span>All</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sort by</label>
            <div className={styles.filterSelectRow}>
              <span>Popularity</span>
              <IconChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>

          <button className={styles.applyBtn} onClick={() => setCurrentPage(1)}><IconFilter size={15} /> Apply Filters</button>
        </div>

        {/* Trending in Category */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Trending in {name}</span>
            <Link to="/trending" className={styles.viewAll}>View all</Link>
          </div>
          <div className={styles.trendingList}>
            {trendingInFantasy.map((n, idx) => (
              <Link key={n.id} to={`/novel/${n.slug}`} className={styles.trendingRow}>
                <span className={styles.trendingRank}>{idx + 1}</span>
                <img src={n.cover} alt={n.title} className={styles.trendingCover} />
                <div className={styles.trendingInfo}>
                  <p className={styles.trendingTitle}>{n.title}</p>
                  <p className={styles.trendingCh}>Ch. {n.chapters}</p>
                </div>
                <div className={`${styles.trendingTrend} ${n.isUp ? styles.trendUp : styles.trendDown}`}>
                  {n.isUp ? <IconArrowUpRight size={14} /> : <IconArrowDownRight size={14} />}
                  <span>{n.trend}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Can't find what you're looking for */}
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Can't find what you're looking for?</h3>
          <p className={styles.panelDesc}>Request a novel and we'll notify you when it's available!</p>
          <Link to="/explore" className={styles.requestBtn}>Request a Novel <IconChevronRight size={14} /></Link>
        </div>
      </aside>
    </div>
  );
}
