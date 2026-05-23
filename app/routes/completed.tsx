import { Link } from 'react-router';
import { IconCheck, IconStar } from '@tabler/icons-react';
import { novels } from '~/data/novels';
import styles from './completed.module.css';

export function meta() {
  return [{ title: 'Completed Novels — Novelya' }];
}

const completedNovels = novels.filter((n) => n.status === 'Completed');

export default function CompletedPage() {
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
          <Link key={novel.id} to={`/novel/${novel.id}`} className={styles.novelRow}>
            <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
            <div className={styles.info}>
              <h3 className={styles.title}>{novel.title}</h3>
              <p className={styles.author}>{novel.author}</p>
              <p className={styles.synopsis}>{novel.synopsis}</p>
              <div className={styles.meta}>
                <span className={styles.completedBadge}><IconCheck size={11} /> Completed</span>
                <span className={styles.metaItem}>{novel.chapters} chapters</span>
                <span className={styles.metaItem}><IconStar size={11} fill="currentColor" style={{ color: 'var(--color-warning)', verticalAlign: 'middle' }} /> {novel.rating}</span>
              </div>
            </div>
            <Link to={`/reader/${novel.id}/1`} className={styles.startBtn} onClick={(e) => e.stopPropagation()}>Start Reading</Link>
          </Link>
        ))}
      </div>
    </div>
  );
}
