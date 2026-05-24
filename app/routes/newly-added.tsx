import { Link, useLoaderData } from 'react-router';
import { IconBookmark, IconSparkles, IconStar } from '@tabler/icons-react';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './newly-added.module.css';

export function meta() {
  return [{ title: 'Newly Added — Novelya' }];
}

export async function loader() {
  return getNovelsPageData({ order: 'newest', limit: 72 });
}

export default function NewlyAddedPage() {
  const { novels } = useLoaderData<typeof loader>();

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Newly Added</h1>
          <p className={styles.pageSub}>{novels.length} novels recently discovered by the scraper.</p>
        </div>

        <div className={styles.novelGrid}>
          {novels.map((novel) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.novelCard}>
              <div className={styles.coverWrap}>
                {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.coverImg} loading="lazy" />}
                {novel.isNew && <span className={styles.newBadge}>NEW</span>}
              </div>
              <div className={styles.cardInfo}>
                <span className={styles.cardTitle}>{novel.title}</span>
                <span className={styles.cardMeta}>Ch. {novel.chapters} · {novel.status}</span>
                <span className={styles.cardRating}><IconStar size={12} fill="currentColor" /> {novel.rating || 'N/A'}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <aside className={styles.aside}>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}><IconSparkles size={16} /> Fresh Genres</h3>
          <div className={styles.genreCloud}>
            {[...new Set(novels.flatMap((novel) => novel.genres))].slice(0, 12).map((genre) => (
              <Link key={genre} to={`/category/${genre.toLowerCase().replace(/\s+/g, '-')}`} className={styles.genreChip}>{genre}</Link>
            ))}
          </div>
        </div>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Save For Later</h3>
          {novels.slice(0, 5).map((novel) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.sideRow}>
              <IconBookmark size={14} />
              <span>{novel.title}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
