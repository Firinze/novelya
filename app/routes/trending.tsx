import { Link } from 'react-router';
import {
  IconStar,
  IconFlame,
  IconChevronRight,
  IconRefresh,
  IconCrown,
  IconBookmark,
  IconBell,
  IconFilter,
  IconChevronDown,
  IconArrowUpRight,
  IconSparkles,
} from '@tabler/icons-react';
import { novels } from '~/data/novels';
import styles from './trending.module.css';

export function meta() {
  return [{ title: 'Trending — Novelya' }];
}

const risingFast = [
  { id: '3', title: 'Dungeon Odyssey', cover: '/novels/regressed-family.jpg', chapters: 98, trend: '245%' },
  { id: '4', title: 'Martial Peak', cover: '/novels/omniscient-reader.jpg', chapters: 3621, trend: '189%' },
  { id: '2', title: 'Return of the Disaster-Class Hero', cover: '/novels/beginning-after-end.jpg', chapters: 118, trend: '156%' },
  { id: '1', title: 'Tales of Demons and Gods', cover: '/novels/solo-leveling.jpg', chapters: 499, trend: '134%' },
  { id: '6', title: 'Mushoku Tensei', cover: '/novels/iron-blooded-sword.jpg', chapters: 98, trend: '112%' },
];

export default function TrendingPage() {
  const trendingList = [
    {
      id: '1',
      title: 'Solo Leveling',
      genre: 'Action · Adventure · Fantasy · Leveling',
      chapters: 179,
      rating: 4.8,
      views: '82.4K',
      lastUpdate: '2 days ago',
      desc: 'The world changed after the gates appeared. And so did he.',
      trend: '+ 122%',
      sparkline: 'M0,25 Q15,5 35,20 T75,8 T100,12',
      cover: '/novels/solo-leveling.jpg',
      currentChapter: 179,
    },
    {
      id: '2',
      title: 'The Lone Leveler',
      genre: 'Action · Fantasy · System · Dungeon',
      chapters: 134,
      rating: 4.6,
      views: '36.1K',
      lastUpdate: '5 days ago',
      desc: 'In a world of hunters and monsters, he is the lone one who levels up.',
      trend: '+ 58%',
      sparkline: 'M0,20 Q20,25 40,15 T80,22 T100,5',
      cover: '/novels/beginning-after-end.jpg',
    },
    {
      id: '6',
      title: 'Revenge of the Iron-Blooded Sword',
      genre: 'Action · Revenge · Reincarnation · Fantasy',
      chapters: 147,
      rating: 4.7,
      views: '27.5K',
      lastUpdate: '1 day ago',
      desc: 'He died a wretched death, betrayed by those he trusted.',
      trend: '+ 45%',
      sparkline: 'M0,22 Q15,10 45,25 T75,5 T100,18',
      cover: '/novels/iron-blooded-sword.jpg',
    },
    {
      id: '5',
      title: 'I Level Up Alone',
      genre: 'Action · Adventure · System · Leveling',
      chapters: 156,
      rating: 4.5,
      views: '17.3K',
      lastUpdate: '3 days ago',
      desc: 'A boy with no talent gains the ability to level up infinitely.',
      trend: '+ 31%',
      sparkline: 'M0,28 Q25,20 45,22 T85,15 T100,10',
      cover: '/novels/northern-blade.jpg',
    },
    {
      id: '4',
      title: 'Omniscient Reader\'s Viewpoint',
      genre: 'Action · Fantasy · System · Survival',
      chapters: 195,
      rating: 4.8,
      views: '41.2K',
      lastUpdate: '4 hours ago',
      desc: 'The novel I was reading became reality.',
      trend: '+ 28%',
      sparkline: 'M0,18 Q30,22 50,12 T90,25 T100,8',
      cover: '/novels/omniscient-reader.jpg',
      currentChapter: 195,
    },
    {
      id: '3',
      title: 'The Beginning After the End',
      genre: 'Action · Adventure · Magic · Reincarnation',
      chapters: 233,
      rating: 4.7,
      views: '31.7K',
      lastUpdate: '1 week ago',
      desc: 'He lived a king\'s life... until death gave him a second chance.',
      trend: '+ 25%',
      sparkline: 'M0,25 Q15,22 45,18 T75,10 T100,15',
      cover: '/novels/regressed-family.jpg',
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Breadcrumb & Header */}
        <nav className={styles.breadcrumb}>
          <Link to="/explore" className={styles.breadLink}>Explore</Link>
          <span className={styles.breadSep}>&gt;</span>
          <span className={styles.breadCurrent}>Trending</span>
        </nav>

        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>
              Trending <IconSparkles size={24} className={styles.titleIcon} />
            </h1>
            <p className={styles.pageSub}>Discover what's hot right now. Updated in real-time.</p>
          </div>
          <div className={styles.headerRight}>
            <span className={styles.lastUpdated}>Last updated: just now</span>
            <button className={styles.refreshBtn} aria-label="Refresh page">
              <IconRefresh size={16} />
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className={styles.tabsRow}>
          <div className={styles.tabs}>
            {['Trending Now', 'This Week', 'This Month', 'All Time'].map((tab, i) => (
              <button key={tab} className={`${styles.tabBtn} ${i === 0 ? styles.tabBtnActive : ''}`}>{tab}</button>
            ))}
          </div>
          <div className={styles.regionSelect}>
            <IconFlame size={16} />
            <span>Global</span>
            <IconChevronDown size={14} />
          </div>
        </div>

        {/* Ranked list of trending novels */}
        <div className={styles.rankList}>
          {trendingList.map((novel, idx) => {
            const rank = idx + 1;
            return (
              <div key={novel.id} className={styles.rankRow}>
                {/* Rank Number & Crown icon */}
                <div className={styles.rankCol}>
                  {rank <= 3 ? (
                    <div className={styles.crownContainer}>
                      <IconCrown
                        size={24}
                        className={`${styles.crownIcon} ${
                          rank === 1 ? styles.crownGold : rank === 2 ? styles.crownSilver : styles.crownBronze
                        }`}
                      />
                      <span className={styles.rankNumberInside}>{rank}</span>
                    </div>
                  ) : (
                    <span className={styles.rankNumber}>{rank}</span>
                  )}
                </div>

                {/* Cover image */}
                <Link to={`/novel/${novel.id}`} className={styles.coverLink}>
                  <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
                </Link>

                {/* Info block */}
                <div className={styles.infoCol}>
                  <div className={styles.titleRow}>
                    <Link to={`/novel/${novel.id}`} className={styles.title}>{novel.title}</Link>
                    {novel.id === '1' && <span className={styles.topBadge}>Top</span>}
                  </div>
                  <div className={styles.tags}>
                    {novel.genre.split(' · ').slice(0, 4).map((g) => (
                      <span key={g} className={styles.tag}>{g}</span>
                    ))}
                  </div>
                  <p className={styles.desc}>{novel.desc}</p>
                  <div className={styles.meta}>
                    <span className={styles.metaItem}>Ch. {novel.chapters}</span>
                    <span className={styles.metaItem}>
                      <IconStar size={11} fill="currentColor" className={styles.starIcon} /> {novel.rating} ({novel.views})
                    </span>
                    <span className={styles.metaItem}>{novel.views} views</span>
                    <span className={styles.metaItem}>{novel.lastUpdate}</span>
                  </div>
                </div>

                {/* Trend sparkline & stats */}
                <div className={styles.trendCol}>
                  <div className={styles.trendPercentage}>
                    <IconArrowUpRight size={16} />
                    <span>{novel.trend}</span>
                  </div>
                  <span className={styles.trendLabel}>vs yesterday</span>
                  {/* Sparkline chart SVG */}
                  <svg className={styles.sparkline} viewBox="0 0 100 30" width="100" height="30">
                    <path d={novel.sparkline} fill="none" stroke="var(--color-primary)" strokeWidth="2" />
                    <circle cx="100" cy="12" r="3" fill="var(--color-primary)" />
                  </svg>
                </div>

                {/* Action button */}
                <div className={styles.actionCol}>
                  <button className={styles.bookmarkBtn} aria-label="Bookmark">
                    <IconBookmark size={16} />
                  </button>
                  {novel.currentChapter ? (
                    <Link to={`/reader/${novel.id}/${novel.currentChapter}`} className={styles.continueBtn}>
                      Continue
                    </Link>
                  ) : (
                    <Link to={`/reader/${novel.id}/1`} className={styles.startBtn}>
                      Start Reading
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button className={styles.viewMoreBtn}>View More <IconChevronDown size={14} /></button>
      </div>

      {/* Right Sidebar */}
      <aside className={styles.aside}>
        {/* Filters */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}><IconFilter size={16} /> Trending Filters</span>
            <button className={styles.panelReset}>Reset</button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Time Period</label>
            <div className={styles.filterSelectRow}>
              <span>Trending Now</span>
              <IconChevronDown size={14} />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Region</label>
            <div className={styles.filterSelectRow}>
              <span>Global</span>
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

          <button className={styles.applyBtn}><IconFilter size={15} /> Apply Filters</button>
        </div>

        {/* Rising Fast */}
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Rising Fast</span>
            <Link to="/trending" className={styles.viewAll}>View all</Link>
          </div>
          <div className={styles.risingList}>
            {risingFast.map((n, idx) => (
              <Link key={n.id} to={`/novel/${n.id}`} className={styles.risingRow}>
                <span className={styles.risingRank}>{idx + 1}</span>
                <img src={n.cover} alt={n.title} className={styles.risingCover} />
                <div className={styles.risingInfo}>
                  <p className={styles.risingTitle}>{n.title}</p>
                  <p className={styles.risingCh}>Ch. {n.chapters}</p>
                </div>
                <div className={styles.risingTrend}>
                  <IconArrowUpRight size={12} />
                  <span>{n.trend}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Stay in the Loop Newsletter */}
        <div className={styles.newsletterPanel}>
          <div className={styles.bellIconWrap}>
            <IconBell size={32} />
          </div>
          <h3 className={styles.newsletterTitle}>Stay in the loop!</h3>
          <p className={styles.newsletterDesc}>
            Enable notifications to get updates on trending novels and new chapters.
          </p>
          <button className={styles.enableNotificationsBtn}>Enable Notifications</button>
        </div>
      </aside>
    </div>
  );
}
