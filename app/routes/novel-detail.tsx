import { useState } from 'react';
import { useParams, Link } from 'react-router';
import {
  IconStar,
  IconEye,
  IconBookmark,
  IconShare,
  IconBook,
  IconChevronRight,
  IconCheck,
  IconClock,
  IconUsers,
  IconAward,
  IconCrown,
  IconChevronDown,
  IconChevronUp,
  IconDots,
  IconPlayerPlay,
  IconLock,
} from '@tabler/icons-react';
import { novels } from '~/data/novels';
import styles from './novel-detail.module.css';

export function meta() {
  return [{ title: 'The Shadow Sovereign — Novelya' }];
}

export default function NovelDetailPage() {
  const { id } = useParams();
  const [inLibrary, setInLibrary] = useState(true);
  const [activeTab, setActiveTab] = useState<'about' | 'chapters' | 'reviews' | 'discussions' | 'more'>('about');
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [chaptersExpanded, setChaptersExpanded] = useState(false);

  // Customize Sung Jinwoo / Solo Leveling (ID 1) to match "The Shadow Sovereign" mockup perfectly
  const isTargetNovel = id === '1' || id === undefined;

  const novelTitle = isTargetNovel ? 'The Shadow Sovereign' : 'Solo Leveling';
  const novelSubtitle = isTargetNovel ? 'The darkness obeys him.' : 'In a world of hunters and monsters...';
  const novelAuthor = isTargetNovel ? 'Nightfall Studios' : 'Chugong';
  const novelCover = '/novels/solo-leveling.jpg';
  const novelGenre = 'Fantasy';
  const novelStatus = 'Ongoing';
  const novelChapters = 512;
  const novelViews = '12.4M';
  const novelReaders = '28.7K';
  const novelRating = 4.8;
  const novelRatingsCount = '3.2K';
  const novelSynopsis = `Reborn as the abandoned son of a fallen noble house, Kael was mocked, betrayed, and cast into oblivion. But when the Shadow System awakens, he gains control over the forbidden power of shadows itself. From the depths of despair, he rises—no longer a victim, but the ruler of darkness. The world will kneel before the Shadow Sovereign.`;

  const tags = ['Fantasy', 'Action', 'Adventure', 'Reincarnation', 'Magic'];
  const themes = ['Revenge', 'Power Growth', 'Survival'];
  const tone = ['Dark', 'Intense', 'Epic'];
  const format = 'Web Novel';

  const latestChaptersList = [
    { num: 186, title: 'The True Heir', date: '2 min ago', isNew: true, isLocked: false },
    { num: 185, title: 'Shadow of the Past', date: '1 day ago', isNew: false, isLocked: true },
    { num: 184, title: 'Power of the Sovereign', date: '2 days ago', isNew: false, isLocked: true },
    { num: 183, title: 'The Royal Selection', date: '3 days ago', isNew: false, isLocked: true },
    { num: 182, title: 'Breaking the Limit', date: '4 days ago', isNew: false, isLocked: true },
  ];

  // Side bar "You May Also Like"
  const recommendations = [
    { id: '11', title: 'Lord of the Mysteries', chapter: 1432, rating: 4.8, cover: '/novels/omniscient-reader.jpg' },
    { id: '6', title: 'Shadow Slave', chapter: 134, rating: 4.7, cover: '/novels/northern-blade.jpg' },
    { id: '3', title: 'Reverend Insanity', chapter: 2334, rating: 4.8, cover: '/novels/iron-blooded-sword.jpg' },
    { id: '2', title: 'The Beginning After The End', chapter: 185, rating: 4.7, cover: '/novels/beginning-after-end.jpg' },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Main Content Area */}
        <div className={styles.mainCol}>
          {/* Cover & Main Details block */}
          <div className={styles.headerBlock}>
            <div className={styles.coverWrapper}>
              <img src={novelCover} alt={novelTitle} className={styles.coverImg} />
            </div>
            <div className={styles.infoWrapper}>
              <div className={styles.titleRow}>
                <h1 className={styles.titleText}>{novelTitle}</h1>
                <span className={styles.verifiedIcon} title="Verified Novel">
                  <IconCheck size={12} className={styles.checkTick} />
                </span>
              </div>
              <p className={styles.subtitleText}>{novelSubtitle}</p>

              <div className={styles.tagsRow}>
                {tags.map((tag) => (
                  <span key={tag} className={styles.tagBadge}>
                    {tag}
                  </span>
                ))}
              </div>

              <div className={styles.authorRow}>
                <div className={styles.authorAvatar}>
                  <img src="/novels/solo-leveling.jpg" alt="" className={styles.avatarImg} />
                </div>
                <span className={styles.authorName}>By {novelAuthor}</span>
                <span className={styles.verifiedIconSmall}>
                  <IconCheck size={9} className={styles.checkTick} />
                </span>
              </div>

              {/* Stats Grid */}
              <div className={styles.statsRow}>
                <div className={styles.statItem}>
                  <IconEye size={16} className={styles.statIcon} />
                  <span><strong>{novelViews}</strong> Views</span>
                </div>
                <div className={styles.statItem}>
                  <IconUsers size={16} className={styles.statIcon} />
                  <span><strong>{novelReaders}</strong> Readers</span>
                </div>
                <div className={styles.statItem}>
                  <IconBook size={16} className={styles.statIcon} />
                  <span><strong>{novelChapters}</strong> Chapters</span>
                </div>
                <div className={styles.statItem}>
                  <IconStar size={16} className={styles.starIcon} fill="currentColor" />
                  <span><strong>{novelRating}</strong> ({novelRatingsCount} ratings)</span>
                </div>
                <div className={styles.rankBadge}>
                  <IconCrown size={12} className={styles.crownIcon} />
                  <span>#2 Top Rated in Fantasy</span>
                </div>
              </div>

              {/* Call to Actions */}
              <div className={styles.actionsRow}>
                <Link to={`/reader/1/186`} className={styles.continueBtn}>
                  <IconBook size={16} /> Continue Reading
                  <span className={styles.continueBtnSub}>Ch. 186 - The True Heir</span>
                </Link>
                <button
                  className={`${styles.libraryBtn} ${inLibrary ? styles.inLibrary : ''}`}
                  onClick={() => setInLibrary(!inLibrary)}
                >
                  {inLibrary ? <IconCheck size={16} /> : <IconBookmark size={16} />}
                  <span>{inLibrary ? 'In Library' : 'Add to Library'}</span>
                </button>
                <button className={styles.optionsBtn} aria-label="More options">
                  <IconDots size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className={styles.tabsRow} role="tablist">
            {(['about', 'chapters', 'reviews', 'discussions', 'more'] as const).map((tab) => {
              const labels: Record<string, string> = {
                about: 'About',
                chapters: 'Chapters',
                reviews: `Reviews ${novelRatingsCount}`,
                discussions: 'Discussions 156',
                more: 'More Like This',
              };
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className={styles.tabContent}>
            {activeTab === 'about' && (
              <div className={styles.aboutTab}>
                {/* Synopsis */}
                <div className={styles.synopsisBlock}>
                  <h3 className={styles.sectionTitle}>Synopsis</h3>
                  <p className={`${styles.synopsisText} ${synopsisExpanded ? styles.expanded : ''}`}>
                    {novelSynopsis}
                  </p>
                  <button
                    className={styles.readMoreBtn}
                    onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                  >
                    <span>{synopsisExpanded ? 'Read less' : 'Read more'}</span>
                    <IconChevronDown size={14} className={`${styles.chevron} ${synopsisExpanded ? styles.rotate : ''}`} />
                  </button>
                </div>

                {/* Attributes Grid */}
                <div className={styles.attributesGrid}>
                  <div className={styles.attrCard}>
                    <span className={styles.attrLabel}>Themes</span>
                    <span className={styles.attrValue}>{themes.join(', ')}</span>
                  </div>
                  <div className={styles.attrCard}>
                    <span className={styles.attrLabel}>Tone</span>
                    <span className={styles.attrValue}>{tone.join(', ')}</span>
                  </div>
                  <div className={styles.attrCard}>
                    <span className={styles.attrLabel}>Format</span>
                    <span className={styles.attrValue}>{format}</span>
                  </div>
                </div>

                {/* Latest Chapters list */}
                <div className={styles.latestChaptersBlock}>
                  <div className={styles.chaptersHeader}>
                    <h3 className={styles.sectionTitle}>Latest Chapters</h3>
                    <Link to={`/novel/1/chapters`} className={styles.viewAllLink}>
                      View all
                    </Link>
                  </div>

                  <div className={styles.chaptersList}>
                    {latestChaptersList.map((ch) => (
                      <div
                        key={ch.num}
                        className={`${styles.chapterRow} ${ch.num === 186 ? styles.activeChapterRow : ''}`}
                      >
                        <div className={styles.chapterLeft}>
                          <span className={styles.chapterNumber}>Chapter {ch.num}</span>
                          {ch.isNew && <span className={styles.newBadge}>New</span>}
                          <span className={styles.chapterTitle}>{ch.title}</span>
                        </div>
                        <div className={styles.chapterRight}>
                          <span className={styles.chapterDate}>{ch.date}</span>
                          {ch.isLocked ? (
                            <IconLock size={14} className={styles.lockIcon} />
                          ) : (
                            <Link to={`/reader/1/${ch.num}`} className={styles.chapterReadBtn}>
                              Read
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    className={styles.viewAllChaptersBtn}
                    onClick={() => setChaptersExpanded(!chaptersExpanded)}
                  >
                    <span>View all 512 chapters</span>
                    <IconChevronDown size={14} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'chapters' && (
              <div className={styles.chaptersTab}>
                <div className={styles.chaptersHeader}>
                  <h3 className={styles.sectionTitle}>Volume 1: The Fallen Heir (Ch. 1 - 50)</h3>
                </div>
                <div className={styles.chaptersList}>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className={styles.chapterRow}>
                      <div className={styles.chapterLeft}>
                        <span className={styles.chapterNumber}>Chapter {i + 1}</span>
                        <span className={styles.chapterTitle}>
                          {['The True Heir', 'Shadows of Betrayal', 'Cast into Oblivion', 'Awakening of the Shadow System', 'First Taste of Power'][i] || 'Adventure Awaits'}
                        </span>
                      </div>
                      <div className={styles.chapterRight}>
                        <span className={styles.chapterDate}>Mar 1, 2024</span>
                        <Link to={`/reader/1/${i + 1}`} className={styles.chapterReadBtn}>
                          Read
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className={styles.sidebarCol}>
          {/* Reading Progress */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Reading Progress</h3>
            <div className={styles.progressWidget}>
              <div className={styles.circularProgressContainer}>
                {/* Circular ring */}
                <svg className={styles.circularSvg} viewBox="0 0 36 36">
                  <path
                    className={styles.circularBg}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={styles.circularFill}
                    strokeDasharray="35, 100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.circularText}>
                  <span className={styles.percentNumber}>35%</span>
                  <span className={styles.percentLabel}>Completed</span>
                </div>
              </div>
              <div className={styles.progressInfo}>
                <span className={styles.progressLabelText}>You are reading</span>
                <span className={styles.progressChapterNum}>Ch. 186</span>
                <span className={styles.progressChapterName}>The True Heir</span>
              </div>
            </div>
            {/* Linear bar */}
            <div className={styles.linearBar}>
              <div className={styles.linearFill} style={{ width: '35%' }} />
            </div>
            <Link to={`/reader/1/186`} className={styles.sidebarContinueBtn}>
              Continue Reading
            </Link>
          </div>

          {/* Rankings */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Rankings</h3>
              <Link to="/trending" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.rankingsList}>
              <div className={styles.rankCard}>
                <div className={styles.rankBadgeNum}>#2</div>
                <div className={styles.rankCardText}>
                  <span className={styles.rankCardTitle}>Top Rated Fantasy</span>
                  <span className={styles.rankCardSub}>Weekly Ranking</span>
                </div>
              </div>
              <div className={styles.rankCard}>
                <div className={styles.rankBadgeNum}>#5</div>
                <div className={styles.rankCardText}>
                  <span className={styles.rankCardTitle}>Most Popular This Week</span>
                  <span className={styles.rankCardSub}>All Genres</span>
                </div>
              </div>
              <div className={styles.rankCard}>
                <div className={styles.rankBadgeNum}>#1</div>
                <div className={styles.rankCardText}>
                  <span className={styles.rankCardTitle}>Trending This Month</span>
                  <span className={styles.rankCardSub}>Fantasy Genre</span>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Achievements</h3>
              <button className={styles.panelHeaderLink}>View all</button>
            </div>
            <div className={styles.achievementsRow}>
              <div className={`${styles.achBadge} ${styles.achGold}`} title="First Step">
                <IconAward size={18} />
              </div>
              <div className={`${styles.achBadge} ${styles.achSilver}`} title="Sovereign Reader">
                <IconCrown size={18} />
              </div>
              <div className={`${styles.achBadge} ${styles.achBronze}`} title="100 Chapters">
                <IconBook size={18} />
              </div>
              <div className={`${styles.achBadge} ${styles.achGold}`} title="Fast Reader">
                <IconClock size={18} />
              </div>
              <div className={`${styles.achBadge} ${styles.achSilver}`} title="Collector">
                <IconBookmark size={18} />
              </div>
              <div className={styles.achBubble}>+12</div>
            </div>
          </div>

          {/* You May Also Like */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>You May Also Like</h3>
              <Link to="/explore" className={styles.panelHeaderLink}>
                View all
              </Link>
            </div>
            <div className={styles.recommendationsList}>
              {recommendations.map((rec) => (
                <Link to={`/novel/${rec.id}`} key={rec.id} className={styles.recItem}>
                  <div className={styles.recCoverWrap}>
                    <img src={rec.cover} alt={rec.title} className={styles.recCoverImg} />
                  </div>
                  <div className={styles.recInfo}>
                    <span className={styles.recTitle}>{rec.title}</span>
                    <span className={styles.recChapter}>Ch. {rec.chapter}</span>
                    <div className={styles.recRating}>
                      <IconStar size={11} className={styles.starIcon} fill="currentColor" />
                      <span>{rec.rating}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
