import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  IconStar,
  IconEye,
  IconBookmark,
  IconChevronRight,
  IconChevronLeft,
  IconCheck,
  IconFlame,
  IconBook,
  IconClock,
  IconBell,
  IconSparkles,
  IconArrowRight,
  IconCrown,
  IconBolt,
} from '@tabler/icons-react';
import styles from './home.module.css';
import { getHomeData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Home — Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  return getHomeData(request);
}

export default function HomePage() {
  const data = useLoaderData<typeof loader>();
  const [savedTrendingIds, setSavedTrendingIds] = useState<Set<string>>(new Set());
  const [premiumEnabled, setPremiumEnabled] = useState(false);
  const [streakDays, setStreakDays] = useState([
    { day: 'M', checked: true },
    { day: 'T', checked: true },
    { day: 'W', checked: true },
    { day: 'T', checked: true },
    { day: 'F', checked: true },
    { day: 'S', checked: true },
    { day: 'S', checked: false },
  ]);

  const continueReading = data.continueReading;
  const trendingToday = data.trendingToday.map((novel, index) => ({ ...novel, rank: index + 1 }));
  const coverList = (items: typeof data.latestUpdates) => items.map((novel) => novel.cover).filter(Boolean).slice(0, 4);
  const latestUpdatesCovers = coverList(data.latestUpdates);
  const newlyAddedCovers = coverList(data.newlyAdded);
  const completedNovelsCovers = coverList(data.completedNovels);
  const popularWeekCovers = coverList(data.popularWeek);
  const recommendedCovers = coverList(data.recommended);
  const topFantasyCovers = coverList(data.topFantasy.length > 0 ? data.topFantasy : data.trendingToday);
  const toggleSavedTrending = (id: string) =>
    setSavedTrendingIds((items) => {
      const next = new Set(items);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Main Column */}
        <div className={styles.mainCol}>
          {/* Welcome Banner */}
          <div className={styles.welcomeBanner}>
            <h1 className={styles.welcomeTitle}>Welcome back, {data.user.displayName}</h1>
            <p className={styles.welcomeSubtitle}>Dive back into your adventures</p>
          </div>

          {/* Continue Reading Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Continue Reading <IconChevronRight size={14} className={styles.titleChevron} />
              </h2>
              <Link to="/library" className={styles.viewAllBtn}>
                View All
              </Link>
            </div>
            <div className={styles.continueGrid}>
              {continueReading.map((novel) => (
                <div key={novel.id} className={styles.continueCard}>
                  <div className={styles.continueCoverWrap}>
                    <Link to={`/novel/${novel.slug}`}>
                      <img src={novel.cover} alt={novel.title} className={styles.continueCover} />
                    </Link>
                  </div>
                  <div className={styles.continueInfo}>
                    <Link to={`/novel/${novel.slug}`} className={styles.continueNovelTitle}>
                      {novel.title}
                    </Link>
                    <span className={styles.continueChapter}>Chapter {novel.currentChapter ?? 1}</span>
                    <div className={styles.continueProgressBlock}>
                      <span className={styles.continuePercent}>{novel.progress}%</span>
                      <div className={styles.continueBar}>
                        <div className={styles.continueFill} style={{ width: `${novel.progress}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {/* Explore More card */}
              <Link to="/explore" className={styles.exploreMoreCard}>
                <div className={styles.exploreIcon}>+</div>
                <span className={styles.exploreTitle}>Explore more</span>
                <span className={styles.exploreDesc}>Find your next favorite novel</span>
              </Link>
            </div>
          </section>

          {/* Trending Today */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Trending Today <IconChevronRight size={14} className={styles.titleChevron} />
              </h2>
              <Link to="/trending" className={styles.viewAllBtn}>
                View All
              </Link>
            </div>
            <div className={styles.trendingGrid}>
              {trendingToday.map((novel) => (
                <div key={novel.id} className={styles.trendingCard}>
                  <div className={styles.trendingCoverWrap}>
                    <Link to={`/novel/${novel.slug}`}>
                      <img src={novel.cover} alt={novel.title} className={styles.trendingCover} />
                    </Link>
                    <div className={styles.rankBadge}>{novel.rank}</div>
                    <button
                      className={styles.dotsOptionBtn}
                      onClick={() => toggleSavedTrending(novel.id)}
                      aria-label="Save novel"
                      aria-pressed={savedTrendingIds.has(novel.id)}
                    >
                      <IconBookmark size={13} fill={savedTrendingIds.has(novel.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className={styles.trendingInfo}>
                    <Link to={`/novel/${novel.slug}`} className={styles.trendingNovelTitle}>
                      {novel.title}
                    </Link>
                    <div className={styles.trendingRating}>
                      <IconStar size={12} className={styles.starIcon} fill="currentColor" />
                      <span>{novel.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Grid categories row 1 */}
          <div className={styles.bottomStatsGrid}>
            {/* Latest Updates Card */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Latest Updates</span>
                <Link to="/latest" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {latestUpdatesCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/latest" className={styles.moreBadge}>
                  +{Math.max(0, data.latestUpdates.length - latestUpdatesCovers.length)}
                </Link>
              </div>
            </div>

            {/* Newly Added Card */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Newly Added</span>
                <Link to="/newly-added" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {newlyAddedCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/newly-added" className={styles.moreBadge}>
                  +{Math.max(0, data.newlyAdded.length - newlyAddedCovers.length)}
                </Link>
              </div>
            </div>

            {/* Completed Novels Card */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Completed Novels</span>
                <Link to="/library" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {completedNovelsCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/library" className={styles.moreBadge}>
                  +{Math.max(0, data.completedNovels.length - completedNovelsCovers.length)}
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Grid categories row 2 */}
          <div className={styles.bottomStatsGrid}>
            {/* Popular This Week */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Popular This Week</span>
                <Link to="/explore" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {popularWeekCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/explore" className={styles.moreBadge}>
                  +{Math.max(0, data.popularWeek.length - popularWeekCovers.length)}
                </Link>
              </div>
            </div>

            {/* Recommended For You */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Recommended For You</span>
                <Link to="/explore" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {recommendedCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/explore" className={styles.moreBadge}>
                  +{Math.max(0, data.recommended.length - recommendedCovers.length)}
                </Link>
              </div>
            </div>

            {/* Top Fantasy */}
            <div className={styles.coversPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Top Fantasy</span>
                <Link to="/category/fantasy" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {topFantasyCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/category/fantasy" className={styles.moreBadge}>
                  +{Math.max(0, data.topFantasy.length - topFantasyCovers.length)}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className={styles.sidebarCol}>
          {/* Reading Streak */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Reading Streak</h3>
            <div className={styles.streakWidget}>
              <div className={styles.streakValueBlock}>
                <span className={styles.streakNum}>{data.stats.streakDays}</span>
                <div className={styles.streakLabelBlock}>
                  <span className={styles.streakValueLabel}>Days in a row</span>
                  <span className={styles.streakValueSub}>Keep it up!</span>
                </div>
              </div>
              {/* Flame illustration/icon glow */}
              <div className={styles.streakFlameWrapper}>
                <IconFlame size={38} className={styles.flameIcon} fill="currentColor" />
                <div className={styles.flameGlow} />
              </div>
            </div>

            {/* Days row checkboxes */}
            <div className={styles.daysRow}>
              {streakDays.map((d, i) => (
                  <button
                    key={i}
                    className={styles.dayCell}
                    onClick={() =>
                      setStreakDays((days) =>
                        days.map((day, index) => index === i ? { ...day, checked: !day.checked } : day),
                      )
                    }
                    aria-label={`Toggle reading day ${d.day}`}
                  >
                    <div className={`${styles.dayCircle} ${d.checked ? styles.dayChecked : ''}`}>
                      {d.checked && <IconCheck size={10} className={styles.checkTick} />}
                    </div>
                    <span className={styles.dayLetter}>{d.day}</span>
                  </button>
              ))}
            </div>
          </div>

          {/* Your Progress */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Your Progress</h3>
            <div className={styles.progressSummary}>
              <div className={styles.progressWheel}>
                <svg className={styles.progressSvg} viewBox="0 0 36 36">
                  <path
                    className={styles.progressRingBg}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={styles.progressRingFill}
                    strokeDasharray="67, 100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.progressWheelText}>
                  {data.stats.totalNovels > 0 ? Math.round((data.stats.completed / data.stats.totalNovels) * 100) : 0}%
                </div>
              </div>

              <div className={styles.progressStats}>
                <span className={styles.progressLabel}>This Week</span>
                <span className={styles.progressValue}>{data.stats.readTimeLabel}</span>
                <span className={styles.progressTrend}>{data.stats.chaptersRead} chapters read</span>
              </div>
            </div>

            {/* Mini bar chart */}
            <div className={styles.barChart}>
              {[30, 45, 60, 80, 50, 40, 20].map((h, i) => {
                const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                const isToday = i === 3; // Thursday active in Image 1
                return (
                  <div key={i} className={styles.chartCol}>
                    <div className={styles.barWrap}>
                      <div
                        className={`${styles.chartBar} ${isToday ? styles.barActive : ''}`}
                        style={{ height: `${h}%` }}
                      />
                    </div>
                    <span className={`${styles.barLabel} ${isToday ? styles.barLabelActive : ''}`}>{days[i]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Announcements */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Announcements</h3>
              <span className={styles.annBadge}>2</span>
            </div>
            <div className={styles.annList}>
              <div className={styles.annRow}>
                <div className={styles.annIconBox} style={{ backgroundColor: 'rgba(124, 77, 255, 0.12)' }}>
                  <IconBolt size={16} className={styles.purpleIcon} />
                </div>
                <div className={styles.annTextCol}>
                  <span className={styles.annTitle}>New Event</span>
                  <p className={styles.annDesc}>Double XP weekend is live! Read more to earn exclusive rewards.</p>
                </div>
                <IconChevronRight size={14} className={styles.annArrow} />
              </div>
              <div className={styles.annRow}>
                <div className={styles.annIconBox} style={{ backgroundColor: 'rgba(255, 181, 71, 0.12)' }}>
                  <IconStar size={16} className={styles.yellowIcon} />
                </div>
                <div className={styles.annTextCol}>
                  <span className={styles.annTitle}>New Feature</span>
                  <p className={styles.annDesc}>Custom reading themes are now available!</p>
                </div>
                <IconChevronRight size={14} className={styles.annArrow} />
              </div>
            </div>
          </div>

          {/* Go Premium Upgrade banner */}
          <div className={styles.premiumBanner}>
            <div className={styles.premiumOverlay} />
            <div className={styles.premiumContent}>
              <h4 className={styles.premiumTitle}>Read without limits.</h4>
              <span className={styles.premiumSub}>Go Premium</span>
              <p className={styles.premiumDesc}>No ads, early access, and more!</p>
              <button className={styles.upgradeBtn} onClick={() => setPremiumEnabled((value) => !value)} aria-pressed={premiumEnabled}>
                <IconBolt size={14} /> {premiumEnabled ? 'Premium Active' : 'Upgrade Now'}
              </button>
            </div>
            {/* Absolute decorative background element */}
            <div className={styles.premiumGlowCircle} />
          </div>
        </aside>
      </div>
    </div>
  );
}
