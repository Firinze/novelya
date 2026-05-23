import { useState } from 'react';
import { useParams, Link } from 'react-router';
import {
  IconSearch,
  IconChevronDown,
  IconChevronUp,
  IconChevronRight,
  IconCheck,
  IconLock,
  IconDots,
  IconPlayerPlay,
  IconBook,
  IconClock,
  IconArrowsShuffle,
  IconBell,
  IconStar,
  IconEye,
  IconUsers,
} from '@tabler/icons-react';
import styles from './chapter-list.module.css';

export function meta() {
  return [{ title: 'Chapters — The Shadow Sovereign — Novelya' }];
}

export default function ChapterListPage() {
  const { id } = useParams();
  const [query, setQuery] = useState('');
  const [inLibrary, setInLibrary] = useState(true);
  const [activeTab, setActiveTab] = useState<'list' | 'volume'>('list');
  const [selectedVolume, setSelectedVolume] = useState('All Volumes');
  const [sortBy, setSortBy] = useState('Oldest First');
  const [collapsedVolumes, setCollapsedVolumes] = useState<Set<number>>(new Set([3, 4, 5, 6]));

  const toggleVolume = (volNum: number) => {
    setCollapsedVolumes((prev) => {
      const next = new Set(prev);
      if (next.has(volNum)) next.delete(volNum);
      else next.add(volNum);
      return next;
    });
  };

  const isTargetNovel = id === '1' || id === undefined;

  const novelTitle = isTargetNovel ? 'The Shadow Sovereign' : 'Solo Leveling';
  const novelCover = '/novels/solo-leveling.jpg';
  const novelGenre = 'Fantasy';
  const novelChapters = 512;
  const novelViews = '12.4M';
  const novelReaders = '28.7K';
  const novelRating = 4.8;
  const novelRatingsCount = '3.2K';
  const novelTags = ['Fantasy', 'Action', 'Adventure', 'Reincarnation', 'Magic'];

  // Mock chapters in Vol 1
  const vol1Chapters = [
    { num: 1, title: 'The True Heir', readTime: '2 min read', date: 'Mar 1, 2024', active: true, locked: false },
    { num: 2, title: 'Shadows of Betrayal', readTime: '2 min read', date: 'Mar 1, 2024', active: false, locked: false },
    { num: 3, title: 'Cast into Oblivion', readTime: '2 min read', date: 'Mar 2, 2024', active: false, locked: false },
    { num: 4, title: 'Awakening of the Shadow System', readTime: '3 min read', date: 'Mar 2, 2024', active: false, locked: false },
    { num: 5, title: 'First Taste of Power', readTime: '2 min read', date: 'Mar 3, 2024', active: false, locked: false },
  ];

  // Mock chapters in Vol 2
  const vol2Chapters = [
    { num: 51, title: 'A New Path', readTime: '2 min read', date: 'Mar 15, 2024', active: false, locked: true },
    { num: 52, title: 'Into the Black City', readTime: '3 min read', date: 'Mar 16, 2024', active: false, locked: true },
    { num: 53, title: 'Trial of the Forgotten', readTime: '3 min read', date: 'Mar 16, 2024', active: false, locked: true },
    { num: 54, title: 'Blood and Shadows', readTime: '2 min read', date: 'Mar 17, 2024', active: false, locked: true },
    { num: 55, title: 'The First Shadow Soldier', readTime: '3 min read', date: 'Mar 17, 2024', active: false, locked: true },
  ];

  const volumes = [
    { num: 1, name: 'Volume 1: The Fallen Heir (Ch. 1 - 50)', chapters: vol1Chapters, count: 50, locked: false },
    { num: 2, name: 'Volume 2: Shadows Rise (Ch. 51 - 100)', chapters: vol2Chapters, count: 50, locked: false },
    { num: 3, name: 'Volume 3: The Shadow Army (Ch. 101 - 150)', count: 50, locked: true },
    { num: 4, name: 'Volume 4: War of Realms (Ch. 151 - 200)', count: 50, locked: true },
    { num: 5, name: 'Volume 5: Sovereign of Shadows (Ch. 201 - 250)', count: 50, locked: true },
    { num: 6, name: 'Volume 6: Beyond the Void (Ch. 251 - 300)', count: 50, locked: true },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Main Column */}
        <div className={styles.mainCol}>
          {/* Breadcrumbs */}
          <div className={styles.breadcrumbs}>
            <span>Home</span>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <span>Fantasy</span>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <span>{novelTitle}</span>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <span className={styles.breadActive}>Chapters</span>
          </div>

          {/* Heading block */}
          <div className={styles.headerBlock}>
            <div>
              <h1 className={styles.titleText}>Chapters</h1>
              <p className={styles.subtitleText}>{novelChapters} chapters</p>
            </div>
            <div className={styles.headerActions}>
              <button
                className={`${styles.libraryBtn} ${inLibrary ? styles.inLibrary : ''}`}
                onClick={() => setInLibrary(!inLibrary)}
              >
                {inLibrary ? <IconCheck size={16} /> : <IconBook size={16} />}
                <span>{inLibrary ? 'In Library' : 'Add to Library'}</span>
              </button>
              <button className={styles.optionsBtn} aria-label="More Options">
                <IconDots size={16} />
              </button>
            </div>
          </div>

          {/* Tabs row */}
          <div className={styles.tabsRow}>
            <button
              className={`${styles.tabBtn} ${activeTab === 'list' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('list')}
            >
              Chapter List
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'volume' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('volume')}
            >
              Volume View
            </button>
          </div>

          {/* Filters toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <IconSearch size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search chapters..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={styles.searchInput}
                aria-label="Search chapters"
              />
            </div>
            <div className={styles.selectsRow}>
              <div className={styles.selectWrapper}>
                <select
                  value={selectedVolume}
                  onChange={(e) => setSelectedVolume(e.target.value)}
                  className={styles.toolbarSelect}
                  aria-label="Filter by volume"
                >
                  <option>All Volumes</option>
                  <option>Volume 1</option>
                  <option>Volume 2</option>
                </select>
                <IconChevronDown size={14} className={styles.selectChevron} />
              </div>
              <div className={styles.selectWrapper}>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={styles.toolbarSelect}
                  aria-label="Sort chapters"
                >
                  <option>Oldest First</option>
                  <option>Newest First</option>
                </select>
                <IconChevronDown size={14} className={styles.selectChevron} />
              </div>
              <button className={styles.collapseBtn}>Collapse All</button>
            </div>
          </div>

          {/* Volume List Accordion */}
          <div className={styles.accordionContainer}>
            {volumes.map((vol) => {
              const isCollapsed = collapsedVolumes.has(vol.num);
              return (
                <div key={vol.num} className={styles.volumeBlock}>
                  <button
                    className={styles.volumeHeader}
                    onClick={() => toggleVolume(vol.num)}
                  >
                    <div className={styles.volumeHeaderLeft}>
                      {isCollapsed ? (
                        <IconChevronRight size={16} className={styles.chevronIcon} />
                      ) : (
                        <IconChevronDown size={16} className={styles.chevronIcon} />
                      )}
                      <span className={styles.volumeTitleText}>{vol.name}</span>
                    </div>
                    {vol.locked && (
                      <div className={styles.volumeHeaderRight}>
                        <span className={styles.volCountBadge}>{vol.count} chapters</span>
                        <IconLock size={14} className={styles.lockIcon} />
                      </div>
                    )}
                  </button>

                  {!isCollapsed && vol.chapters && (
                    <div className={styles.chaptersList}>
                      {vol.chapters.map((ch) => (
                        <div
                          key={ch.num}
                          className={`${styles.chapterRow} ${ch.active ? styles.activeChapterRow : ''}`}
                        >
                          <div className={styles.chapterNumCol}>
                            <span>Chapter {ch.num}</span>
                          </div>
                          <div className={styles.chapterTitleCol}>
                            <span>{ch.title}</span>
                          </div>
                          <div className={styles.chapterReadTimeCol}>
                            <span>{ch.readTime}</span>
                          </div>
                          <div className={styles.chapterDateCol}>
                            <span>{ch.date}</span>
                          </div>
                          <div className={styles.chapterActionCol}>
                            {ch.locked ? (
                              <IconLock size={14} className={styles.lockIcon} />
                            ) : ch.active ? (
                              <Link to={`/reader/1/${ch.num}`} className={styles.playBtn} aria-label="Play">
                                <IconPlayerPlay size={10} fill="currentColor" />
                              </Link>
                            ) : (
                              <button className={styles.dotsBtn} aria-label="Options">
                                <IconDots size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <div className={styles.moreChaptersRow}>
                        <span>... 45 more chapters</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div className={styles.moreVolumesRow}>
              <span>... and 5 more volumes</span>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className={styles.sidebarCol}>
          {/* Top Novel card */}
          <div className={styles.panelCard}>
            <div className={styles.sideNovelInfo}>
              <div className={styles.sideCover}>
                <img src={novelCover} alt={novelTitle} className={styles.sideCoverImg} />
              </div>
              <div className={styles.sideMeta}>
                <div className={styles.sideTitleRow}>
                  <span className={styles.sideNovelTitle}>{novelTitle}</span>
                  <span className={styles.verifiedBadge}>
                    <IconCheck size={9} className={styles.checkTick} />
                  </span>
                </div>
                <div className={styles.sideTags}>
                  {novelTags.slice(0, 3).map((t) => (
                    <span key={t} className={styles.sideTag}>{t}</span>
                  ))}
                </div>
                <div className={styles.sideStatsRow}>
                  <div className={styles.sideStatItem}>
                    <IconEye size={12} />
                    <span>{novelViews}</span>
                  </div>
                  <div className={styles.sideStatItem}>
                    <IconUsers size={12} />
                    <span>{novelReaders}</span>
                  </div>
                  <div className={styles.sideStatItem}>
                    <IconBook size={12} />
                    <span>{novelChapters}</span>
                  </div>
                </div>
                <div className={styles.sideRating}>
                  <IconStar size={12} className={styles.starIcon} fill="currentColor" />
                  <span><strong>{novelRating}</strong> ({novelRatingsCount} ratings)</span>
                </div>
              </div>
            </div>
            <Link to={`/reader/1/186`} className={styles.sidebarContinueBtn}>
              Continue Reading
              <span className={styles.sidebarContinueBtnSub}>Ch. 186 - The True Heir</span>
            </Link>
          </div>

          {/* Current Reading */}
          <div className={styles.currentReadingPanel}>
            <div className={styles.currentReadingLeft}>
              <span className={styles.curLabel}>You are currently reading</span>
              <span className={styles.curChapterTitle}>
                Chapter 186 <span className={styles.newBadgeMini}>NEW</span>
              </span>
              <span className={styles.curChapterName}>The True Heir</span>
            </div>
            <Link to={`/reader/1/186`} className={styles.curArrowBtn}>
              <IconChevronRight size={16} />
            </Link>
          </div>

          {/* Quick Actions */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Quick Actions</h3>
            <div className={styles.quickActionsList}>
              <Link to={`/reader/1/512`} className={styles.quickActionRow}>
                <div className={styles.quickActionLeft}>
                  <IconBook size={16} className={styles.actionIcon} />
                  <span>Read Latest Chapter</span>
                </div>
                <span className={styles.actionChBadge}>Ch. 512</span>
              </Link>
              <Link to={`/reader/1/1`} className={styles.quickActionRow}>
                <div className={styles.quickActionLeft}>
                  <IconBook size={16} className={styles.actionIcon} />
                  <span>Read from Beginning</span>
                </div>
                <span className={styles.actionChBadge}>Ch. 1</span>
              </Link>
              <button className={styles.quickActionRow}>
                <div className={styles.quickActionLeft}>
                  <IconArrowsShuffle size={16} className={styles.actionIcon} />
                  <span>Random Chapter</span>
                </div>
                <span className={styles.actionChBadge}>Surprise me!</span>
              </button>
            </div>
          </div>

          {/* Chapter Statistics */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Chapter Statistics</h3>
            <div className={styles.statsList}>
              {[
                { label: 'Total Chapters', value: '512' },
                { label: 'Volumes', value: '11' },
                { label: 'Average Length', value: '2-4 min' },
                { label: 'Release Frequency', value: '1-2 chap/day' },
                { label: 'First Release', value: 'Mar 1, 2024' },
                { label: 'Latest Release', value: 'May 29, 2024' },
              ].map((s) => (
                <div key={s.label} className={styles.statRow}>
                  <span className={styles.statLabel}>{s.label}</span>
                  <span className={styles.statVal}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Never miss a chapter notifications panel */}
          <div className={styles.newsletterPanel}>
            <div className={styles.newsletterContent}>
              <h3 className={styles.newsletterTitle}>Never miss a chapter!</h3>
              <p className={styles.newsletterDesc}>
                Enable notifications to get notified when new chapters are released.
              </p>
              <button className={styles.enableNotificationsBtn}>
                Enable Notifications
              </button>
            </div>
            <div className={styles.bellDecoration}>
              <IconBell size={76} className={styles.bellDecorIcon} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
