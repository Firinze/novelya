import { Link, useLoaderData } from 'react-router';
import { IconCheck, IconStar } from '@tabler/icons-react';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './completed.module.css';

export function meta() {
  return [{ title: 'Completed Novels — Novelya' }];
}

export async function loader() {
  return getNovelsPageData({ status: 'completed', order: 'rating', limit: 48 });
}

export default function CompletedPage() {
  const { novels: completedNovels } = useLoaderData<typeof loader>();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>Completed Novels</h1>
          <IconCheck size={22} className={styles.titleIcon} />
        </div>
        <p className={styles.pageSub}>Fully finished novels ready to binge from start to end</p>
      </div>

      <div className={styles.grid}>
        {completedNovels.map((novel) => (
          <article key={novel.id} className={styles.novelRow}>
            <Link to={`/novel/${novel.slug}`} aria-label={novel.title}>
              <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
            </Link>
            <div className={styles.info}>
              <Link to={`/novel/${novel.slug}`} className={styles.title}>{novel.title}</Link>
              <p className={styles.author}>{novel.author}</p>
              <p className={styles.synopsis}>{novel.synopsis}</p>
              <div className={styles.meta}>
                <span className={styles.completedBadge}><IconCheck size={11} /> Completed</span>
                <span className={styles.metaItem}>{novel.chapters} chapters</span>
                <span className={styles.metaItem}><IconStar size={11} fill="currentColor" style={{ color: 'var(--color-warning)', verticalAlign: 'middle' }} /> {novel.rating}</span>
              </div>
            </div>
            <Link to={`/reader/${novel.slug}/1`} className={styles.startBtn}>Start Reading</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
