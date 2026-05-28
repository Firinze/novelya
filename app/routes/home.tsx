import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  IconStar,
  IconBookmark,
  IconChevronRight,
  IconCheck,
  IconFlame,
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

  const continueReading = data.continueReading;
  const trendingToday = data.trendingToday.map((novel, index) => ({ ...novel, rank: index + 1 }));
  const coverList = (items: typeof data.latestUpdates) => items.map((novel) => novel.cover).filter(Boolean).slice(0, 4);
  const latestUpdatesCovers = coverList(data.latestUpdates);
  const newlyAddedCovers = coverList(data.newlyAdded);
  const completedNovelsCovers = coverList(data.completedNovels);
  const popularWeekCovers = coverList(data.popularWeek);
  const recommendedCovers = coverList(data.recommended);
  const topFantasyCovers = coverList(data.topFantasy.length > 0 ? data.topFantasy : data.trendingToday);
  const streakDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => {
    const activity = data.stats.weeklyActivity?.[index];
    return {
      day,
      checked: Boolean(activity?.read),
    };
  });
  const completionPercent = data.stats.totalNovels > 0 ? Math.round((data.stats.completed / data.stats.totalNovels) * 100) : 0;
  const activeDayIndex = (new Date().getDay() + 6) % 7;
  const weeklyBars = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
    const activity = data.stats.weeklyActivity?.[index];
    const durationSeconds = activity?.secondsRead ?? 0;
    const height = durationSeconds > 0 ? Math.min(80, Math.max(12, Math.round((durationSeconds / 3600) * 80))) : 8;
    return {
      day,
      height,
      active: index === activeDayIndex,
    };
  });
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
                <Link to="/completed" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {completedNovelsCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/completed" className={styles.moreBadge}>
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
                <Link to="/trending" className={styles.panelLink}>
                  View All
                </Link>
              </div>
              <div className={styles.coversRow}>
                {popularWeekCovers.map((cover, idx) => (
                  <div key={idx} className={styles.miniCoverWrap}>
                    <img src={cover} alt="" className={styles.miniCover} />
                  </div>
                ))}
                <Link to="/trending" className={styles.moreBadge}>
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
                  <div
                    key={i}
                    className={styles.dayCell}
                    aria-label={`Reading day ${d.day}`}
                  >
                    <div className={`${styles.dayCircle} ${d.checked ? styles.dayChecked : ''}`}>
                      {d.checked && <IconCheck size={10} className={styles.checkTick} />}
                    </div>
                    <span className={styles.dayLetter}>{d.day}</span>
                  </div>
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
                    strokeDasharray={`${completionPercent}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.progressWheelText}>
                  {completionPercent}%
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
              {weeklyBars.map((bar, i) => {
                return (
                  <div key={i} className={styles.chartCol}>
                    <div className={styles.barWrap}>
                      <div
                        className={`${styles.chartBar} ${bar.active ? styles.barActive : ''}`}
                        style={{ height: `${bar.height}%` }}
                      />
                    </div>
                    <span className={`${styles.barLabel} ${bar.active ? styles.barLabelActive : ''}`}>{bar.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Announcements disabled until the notification/events module is wired to real data. */}

          {/* Premium banner disabled until the paid/pro module exists. */}
        </aside>
      </div>
    </div>
  );
}
