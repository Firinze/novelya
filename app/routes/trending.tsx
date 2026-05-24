import { Link, useLoaderData } from 'react-router';
import { IconFlame, IconStar, IconTrendingUp } from '@tabler/icons-react';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './trending.module.css';

export function meta() {
  return [{ title: 'Trending — Novelya' }];
}

export async function loader() {
  return getNovelsPageData({ order: 'trending', limit: 72 });
}

export default function TrendingPage() {
  const { novels } = useLoaderData<typeof loader>();

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Trending</h1>
          <p className={styles.pageSub}>Ranked from real imported novels and activity signals.</p>
        </div>

        <div className={styles.trendingGrid}>
          {novels.map((novel, index) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.trendCard}>
              <div className={styles.rankBadge}>#{index + 1}</div>
              {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.coverImg} loading="lazy" />}
              <div className={styles.cardInfo}>
                <span className={styles.cardTitle}>{novel.title}</span>
                <span className={styles.cardMeta}>Ch. {novel.chapters} · {novel.genre}</span>
                <span className={styles.cardRating}><IconStar size={12} fill="currentColor" /> {novel.rating || 'N/A'}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <aside className={styles.aside}>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}><IconFlame size={16} /> Hot Now</h3>
          {novels.slice(0, 6).map((novel, index) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.sideRow}>
              <IconTrendingUp size={14} />
              <span>#{index + 1} {novel.title}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
