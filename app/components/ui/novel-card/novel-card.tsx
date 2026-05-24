import { Link } from 'react-router';
import { IconStar, IconBookmark, IconDotsVertical } from '@tabler/icons-react';
import type { NovelView as Novel } from '~/models/novelya.server';
import styles from './novel-card.module.css';

interface NovelCardProps {
  novel: Novel;
  rank?: number;
  showProgress?: boolean;
  className?: string;
}

export function NovelCard({ novel, rank, showProgress }: NovelCardProps) {
  return (
    <Link to={`/novel/${novel.slug}`} className={styles.card}>
      <div className={styles.coverWrap}>
        <img src={novel.cover} alt={novel.title} className={styles.cover} loading="lazy" />
        {rank && <span className={styles.rank}>{rank}</span>}
        <div className={styles.overlay}>
          <span className={styles.genre}>{novel.genre}</span>
        </div>
        <button
          className={styles.bookmarkBtn}
          onClick={(e) => { e.preventDefault(); }}
          aria-label="Bookmark"
        >
          <IconBookmark size={14} />
        </button>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{novel.title}</h3>
        <div className={styles.meta}>
          <span className={styles.chapters}>Ch. {novel.currentChapter ?? novel.chapters}</span>
          <span className={styles.rating}>
            <IconStar size={11} fill="currentColor" />
            {novel.rating}
          </span>
        </div>
        {showProgress && novel.progress !== undefined && (
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${novel.progress}%` }} />
          </div>
        )}
      </div>
    </Link>
  );
}
