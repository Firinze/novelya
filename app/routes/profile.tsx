import { useState } from 'react';
import { Link } from 'react-router';
import {
  IconCheck,
  IconEdit,
  IconStar,
  IconBook,
  IconClock,
  IconMessage,
  IconUsers,
  IconChevronRight,
  IconBrandDiscord,
  IconBrandTwitter,
  IconPlus,
} from '@tabler/icons-react';
import styles from './profile.module.css';

export function meta() {
  return [{ title: 'Seishiro — Profile — Novelya' }];
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Lists' | 'Reviews' | 'Comments' | 'Bookmarks' | 'Activity'>('Overview');

  const stats = [
    { label: 'Novels Read', value: '128', sub: 'Across all shelves', icon: IconBook, color: '#7C4DFF' },
    { label: 'Chapters Read', value: '2,456', sub: 'Total chapters', icon: IconBook, color: '#4DA3FF' },
    { label: 'Reading Time', value: '248h', sub: '10 days 8 hours', icon: IconClock, color: '#32D583' },
    { label: 'Reviews', value: '36', sub: 'Public reviews', icon: IconMessage, color: '#FFB547' },
    { label: 'Followers', value: '142', sub: 'People following', icon: IconUsers, color: '#FF5D73' },
    { label: 'Following', value: '67', sub: 'Following', icon: IconUsers, color: '#9B6BFF' },
  ];

  const currentlyReading = [
    { id: '1', title: 'The Shadow Sovereign', chapter: 186, progress: 35, cover: '/novels/solo-leveling.jpg' },
    { id: '2', title: 'Chronicles of the Frostborn', chapter: 241, progress: 48, cover: '/novels/beginning-after-end.jpg' },
    { id: '4', title: 'System: Infinite Loading', chapter: 320, progress: 71, cover: '/novels/omniscient-reader.jpg' },
  ];

  const recentlyCompleted = [
    { id: '11', title: 'Lord of the Mysteries', chapter: 1432, cover: '/novels/regressed-family.jpg', date: 'May 10, 2024' },
    { id: '13', title: 'Shadow Slave', chapter: 1347, cover: '/novels/northern-blade.jpg', date: 'Apr 30, 2024' },
    { id: '14', title: 'The Legendary Moonlight Sculptor', chapter: 1734, cover: '/novels/iron-blooded-sword.jpg', date: 'Apr 20, 2024' },
    { id: '15', title: 'Trash of the Count\'s Family', chapter: 152, cover: '/novels/solo-leveling.jpg', date: 'Apr 12, 2024' },
  ];

  const favoriteGenres = ['Fantasy', 'Action', 'Adventure', 'System', 'Reincarnation'];

  const aboutMe = [
    { label: 'Member since', value: 'Nov 18, 2023' },
    { label: 'Gender', value: 'Male' },
    { label: 'Location', value: 'Unknown' },
    { label: 'Language', value: 'English' },
    { label: 'Reading on', value: 'Web, iOS App' },
  ];

  const readingPreferences = [
    { label: 'Reading Mode', value: 'Dark' },
    { label: 'Default View', value: 'Scroll' },
    { label: 'Text Size', value: 'Medium' },
    { label: 'Auto Scroll', value: 'On' },
    { label: 'Highlight Quotes', value: 'On' },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Banner Block */}
        <div className={styles.bannerBlock}>
          <div className={styles.bannerBg} style={{ backgroundImage: `url('/hero-character.jpg')` }} />
          <div className={styles.bannerOverlay} />
          <div className={styles.bannerContent}>
            <div className={styles.avatarWrap}>
              <img src="/novels/solo-leveling.jpg" alt="" className={styles.avatarImg} />
              <button className={styles.avatarEditBtn} aria-label="Edit Avatar">
                <IconEdit size={14} />
              </button>
            </div>

            <div className={styles.userMeta}>
              <div className={styles.nameRow}>
                <span className={styles.displayName}>Seishiro</span>
                <span className={styles.verifiedIcon} title="Verified Avid Reader">
                  <IconCheck size={9} className={styles.checkTick} />
                </span>
              </div>
              <span className={styles.handle}>@seishiro &middot; Joined Nov 18, 2023</span>
              <p className={styles.bio}>Just a reader who loves immersive stories and unforgettable worlds.</p>
            </div>

            <button className={styles.editProfileBtn}>
              <IconEdit size={14} /> Edit Profile
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className={styles.statCard}>
                <div className={styles.statIconBox} style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                  <Icon size={18} />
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

        {/* Tab row navigation */}
        <div className={styles.tabsRow} role="tablist">
          {(['Overview', 'Lists', 'Reviews', 'Comments', 'Bookmarks', 'Activity'] as const).map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab content split layout */}
        <div className={styles.splitGrid}>
          {/* Left Column widgets */}
          <div className={styles.leftCol}>
            {/* Currently Reading */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Currently Reading</h3>
                <Link to="/library" className={styles.panelLink}>
                  View all
                </Link>
              </div>
              <div className={styles.readingList}>
                {currentlyReading.map((novel) => (
                  <div key={novel.id} className={styles.readingItem}>
                    <div className={styles.readingLeft}>
                      <div className={styles.readingCoverWrap}>
                        <img src={novel.cover} alt={novel.title} className={styles.readingCoverImg} />
                      </div>
                      <div className={styles.readingInfo}>
                        <Link to={`/novel/${novel.id}`} className={styles.readingTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.readingChapter}>Chapter {novel.chapter}</span>
                      </div>
                    </div>
                    <div className={styles.readingRight}>
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${novel.progress}%` }} />
                      </div>
                      <span className={styles.progressPercent}>{novel.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recently Completed */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Recently Completed</h3>
                <Link to="/library" className={styles.panelLink}>
                  View all
                </Link>
              </div>
              <div className={styles.completedGrid}>
                {recentlyCompleted.map((novel) => (
                  <div key={novel.id} className={styles.gridCard}>
                    <div className={styles.gridCoverWrap}>
                      <Link to={`/novel/${novel.id}`}>
                        <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                      </Link>
                      <div className={styles.checkmarkBadge}>
                        <IconCheck size={9} className={styles.checkTick} />
                      </div>
                    </div>
                    <div className={styles.gridInfo}>
                      <Link to={`/novel/${novel.id}`} className={styles.gridTitle}>
                        {novel.title}
                      </Link>
                      <span className={styles.gridChapter}>Ch. {novel.chapter}</span>
                      <span className={styles.gridDate}>{novel.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Favorite Genres */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Favorite Genres</h3>
              <div className={styles.genresRow}>
                {favoriteGenres.map((g) => (
                  <span key={g} className={styles.genreBadge}>
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column widgets */}
          <div className={styles.rightCol}>
            {/* About Me */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>About Me</h3>
              <div className={styles.aboutList}>
                {aboutMe.map((item) => (
                  <div key={item.label} className={styles.aboutRow}>
                    <span className={styles.aboutLabel}>{item.label}</span>
                    <span className={styles.aboutValue}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reading Preferences */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Reading Preferences</h3>
              <div className={styles.prefList}>
                {readingPreferences.map((pref) => (
                  <div key={pref.label} className={styles.prefRow}>
                    <span className={styles.prefLabel}>{pref.label}</span>
                    <span className={styles.prefValue}>{pref.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Social Links</h3>
              <div className={styles.socialsRow}>
                <button className={styles.socialBtn} aria-label="Discord">
                  <IconBrandDiscord size={18} />
                </button>
                <button className={styles.socialBtn} aria-label="Twitter">
                  <IconBrandTwitter size={18} />
                </button>
                <button className={styles.addLinkBtn}>
                  <IconPlus size={14} /> Add Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
