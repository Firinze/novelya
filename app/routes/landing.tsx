import type { CSSProperties } from 'react';
import { Link, redirect, useLoaderData } from 'react-router';
import {
  IconArrowRight,
  IconBook,
  IconBookmark,
  IconChevronRight,
  IconDeviceMobile,
  IconMoon,
  IconSearch,
  IconSparkles,
  IconStar,
  IconSun,
} from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { getLandingData, getOptionalCurrentUser } from '~/models/novelya.server';
import styles from './landing.module.css';

export function meta() {
  return [{ title: 'Novelya - Discover Stories Worth Reading' }];
}

export async function loader({ request }: { request: Request }) {
  if (await getOptionalCurrentUser(request)) {
    throw redirect('/home');
  }

  return getLandingData();
}

function formatStat(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M+`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K+`;
  return `${value}+`;
}

function uniqueNovels<T extends { id: string }>(items: T[]) {
  return items.filter((item, index, list) => list.findIndex((current) => current.id === item.id) === index);
}

// Utiliser seulement 2 couleurs principales
const categoryColors = [
  'rgba(124, 77, 255, .85)',  // Violet principal
  'rgba(59, 130, 246, .85)',  // Bleu secondaire
];

const featureCards = [
  {
    icon: IconBook,
    title: 'Comfortable Reader',
    desc: 'Adjust font, spacing, theme, width and focus mode for long reading sessions.',
  },
  {
    icon: IconBookmark,
    title: 'Synced Library',
    desc: 'Keep reading, planned, favorites and completed novels in one clean place.',
  },
  {
    icon: IconSearch,
    title: 'Fast Discovery',
    desc: 'Search by novel, genre, tag and chapter count with real imported metadata.',
  },
  {
    icon: IconDeviceMobile,
    title: 'Built for Every Screen',
    desc: 'Move between desktop, tablet and mobile without losing your place.',
  },
  {
    icon: IconSparkles,
    title: 'Fresh Updates',
    desc: 'The catalog is prepared for recurring source updates and new chapters.',
  },
  {
    icon: IconStar,
    title: 'Real Covers',
    desc: 'Novel cards use the actual imported covers whenever the source provides them.',
  },
];

export default function LandingPage() {
  const data = useLoaderData<typeof loader>();
  const { resolvedScheme, setColorScheme } = useColorScheme();
  const isDark = resolvedScheme === 'dark';
  const heroNovels = uniqueNovels([...data.trending, ...data.latest, ...data.newest]).slice(0, 3);
  const spotlight = heroNovels[0] ?? data.latest[0] ?? data.newest[0];
  const miniNovels = uniqueNovels([...data.trending.slice(1), ...data.latest, ...data.newest]).slice(0, 6);
  const categories = [...data.genres].sort((a, b) => b.count - a.count).slice(0, 8);
  const allNovels = uniqueNovels([...data.trending, ...data.latest, ...data.newest]);
  const rankingGroups = [
    { title: 'Trending', novels: data.trending.slice(0, 4), href: '/trending' },
    { title: 'Latest', novels: data.latest.slice(0, 4), href: '/latest' },
    { title: 'New', novels: data.newest.slice(0, 4), href: '/newly-added' },
    { title: 'Completed', novels: data.completed.slice(0, 4), href: '/completed' },
  ];
  const stats = [
    { value: formatStat(data.stats.chapters), label: 'Chapters indexed' },
    { value: formatStat(data.stats.readers), label: 'Readers' },
    { value: formatStat(data.stats.novels), label: 'Novels' },
    { value: formatStat(data.stats.genres), label: 'Genres' },
  ];

  return (
    <div className={`${styles.page} app-page-enter`}>
      <header className={styles.header}>
        <div className={styles.container}>
          <nav className={styles.nav} aria-label="Main navigation">
            <Link to="/" className={styles.logoLink} aria-label="Novelya">
              <img src={isDark ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
            </Link>
            <div className={styles.navActions}>
              <button
                className={styles.themeToggle}
                onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
                aria-label="Toggle theme"
              >
                <span>{isDark ? <IconSun size={13} /> : <IconMoon size={13} />}</span>
              </button>
              <Link className={`${styles.btn} ${styles.btnGhost}`} to="/login">Log in</Link>
              <Link className={`${styles.btn} ${styles.btnPrimary}`} to="/register">Sign up</Link>
            </div>
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroBackdrop} aria-hidden="true">
            {heroNovels.map((novel, index) => (
              <img
                key={novel.id}
                src={novel.cover || '/hero-character.jpg'}
                alt=""
                className={`${styles.backdropCover} ${styles[`backdropCover${index + 1}`]}`}
              />
            ))}
          </div>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <div className={styles.heroContent}>
              <div className={styles.eyebrow}>Smart Webnovel Reading</div>
              <h1 className={styles.heroTitle}>
                Novelya <span>Stories Worth Obsessing Over</span>
              </h1>
              <p className={styles.heroText}>
                Discover fantasy, cultivation, system, romance and action novels through a fast reading platform built around real covers, clean tracking and comfortable chapters.
              </p>
              <div className={styles.heroActions}>
                <Link className={`${styles.btn} ${styles.btnPrimary}`} to="/register">
                  Start Reading <IconArrowRight size={16} />
                </Link>
                <Link className={`${styles.btn} ${styles.btnGhost}`} to="/explore">Explore Library</Link>
              </div>
              <div className={styles.stats}>
                {stats.map((stat) => (
                  <div key={stat.label} className={styles.stat}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        {/* Bandeau défilant de couvertures (Marquee) */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Explore Our Library</h2>
            </div>
            <div className={styles.marquee}>
              <div className={styles.marqueeTrack}>
                {[...allNovels, ...allNovels].slice(0, 30).map((novel, idx) => (
                  <Link key={`${novel.id}-${idx}`} to={`/novel/${novel.slug}`} className={styles.marqueeItem} title={novel.title}>
                    {novel.cover && <img src={novel.cover} alt={novel.title} />}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Browse by Category</h2>
              <Link to="/explore">View all <IconChevronRight size={14} /></Link>
            </div>
            <div className={styles.categoryGrid}>
              {(() => {
                const usedCovers = new Set<string>();
                return categories.map((genre, index) => {
                  const genreNovel = allNovels.find(
                    novel => {
                      if (!novel.cover) return false;
                      const matchesGenre = novel.genres.some(g => g.toLowerCase() === genre.name.toLowerCase());
                      return matchesGenre && !usedCovers.has(novel.cover);
                    }
                  ) ?? allNovels.find(
                    novel => novel.genres.some(g => g.toLowerCase() === genre.name.toLowerCase())
                  );

                  if (genreNovel?.cover) {
                    usedCovers.add(genreNovel.cover);
                  }

                  return (
                    <Link
                      key={genre.slug}
                      to={`/category/${genre.slug}`}
                      className={styles.categoryCard}
                      style={{ 
                        '--accent': categoryColors[index % categoryColors.length],
                        backgroundImage: genreNovel ? `url(${genreNovel.cover})` : 'none'
                      } as CSSProperties}
                    >
                      <strong>{genre.name}</strong>
                    </Link>
                  );
                });
              })()}
            </div>
          </div>
        </section>

        {spotlight && (
          <section className={styles.section}>
            <div className={styles.container}>
              <div className={styles.sectionHead}>
                <h2>Trending Now</h2>
                <Link to="/trending">View all <IconChevronRight size={14} /></Link>
              </div>
              <div className={styles.trendingLayout}>
                <Link to={`/novel/${spotlight.slug}`} className={styles.spotlight}>
                  <img src={spotlight.cover || '/hero-character.jpg'} alt={spotlight.title} className={styles.spotlightCover} />
                  <div className={styles.spotlightInfo}>
                    <h3>{spotlight.title}</h3>
                    <div className={styles.tags}>
                      {spotlight.genres.slice(0, 3).map((genre) => <span key={genre}>{genre}</span>)}
                    </div>
                    <strong><IconStar size={14} fill="currentColor" /> {spotlight.rating || 'N/A'} · {spotlight.chapters} chapters</strong>
                    <p>{spotlight.synopsis}</p>
                    <span className={`${styles.btn} ${styles.btnPrimary}`}>Read Now</span>
                  </div>
                </Link>
                <div className={styles.novelGrid}>
                  {miniNovels.map((novel) => (
                    <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.novelMini}>
                      <img src={novel.cover || '/hero-character.jpg'} alt={novel.title} />
                      <div>
                        <b>{novel.title}</b>
                        <span><IconStar size={12} fill="currentColor" /> {novel.rating || 'N/A'}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Rankings</h2>
              <Link to="/trending">View all <IconChevronRight size={14} /></Link>
            </div>
            <div className={styles.rankings}>
              {rankingGroups.map((group) => (
                <Link key={group.title} to={group.href} className={styles.rankCard}>
                  <h3>{group.title}</h3>
                  {group.novels.map((novel, index) => (
                    <div key={novel.id} className={styles.rankItem}>
                      <em>{String(index + 1).padStart(2, '0')}</em>
                      <img src={novel.cover || '/hero-character.jpg'} alt="" />
                      <div>
                        <b>{novel.title}</b>
                        <small><IconStar size={11} fill="currentColor" /> {novel.rating || 'N/A'}</small>
                      </div>
                    </div>
                  ))}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.aiSection}>
          <div className={styles.container}>
            <div className={styles.aiPanel}>
              <div>
                <div className={styles.eyebrow}>Personalized Discovery</div>
                <h2>Find the next novel that fits your taste</h2>
                <p>
                  Novelya organizes genres, rankings and recent updates so readers can move from discovery to chapter one without friction.
                </p>
              </div>
              <div className={styles.mockup}>
                <strong>For You</strong>
                <div className={styles.mockRow}>
                  {uniqueNovels([...data.trending, ...data.newest]).slice(0, 5).map((novel) => (
                    <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.mockBook}>
                      <img src={novel.cover || '/hero-character.jpg'} alt={novel.title} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>The Reading Experience</h2>
            </div>
            <div className={styles.features}>
              {featureCards.map(({ icon: Icon, title, desc }) => (
                <div key={title} className={styles.featureCard}>
                  <div className={styles.icon}><Icon size={20} /></div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className={styles.container}>
          <div className={styles.cta}>
            <div>
              <h2>Start Your Next Obsession</h2>
              <p>Create an account, build your library and continue reading across your Novelya pages.</p>
            </div>
            <Link className={styles.ctaBtn} to="/register">Create Free Account</Link>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerSimple}>
            <img 
              src={isDark ? '/logo_sombre.png' : '/logo_jour.png'} 
              alt="Novelya" 
              className={styles.footerLogo} 
            />
            <p>Discover, read and track webnovels with real imported metadata. © 2026 Novelya. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
