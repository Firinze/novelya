import { Link, useLoaderData } from 'react-router';
import { IconBell, IconBookmark, IconClock, IconStar } from '@tabler/icons-react';
import { getNovelsPageData } from '~/models/novelya.server';
import styles from './latest.module.css';

export function meta() {
  return [{ title: 'Latest Updates — Novelya' }];
}

export async function loader() {
  return getNovelsPageData({ order: 'latest', limit: 72 });
}

export default function LatestPage() {
  const { novels } = useLoaderData<typeof loader>();

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Latest Updates</h1>
          <p className={styles.pageSub}>Fresh chapters and updated novels from the database.</p>
        </div>

        <div className={styles.updatesList}>
          {novels.map((novel) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.updateRow}>
              {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.updateCover} loading="lazy" />}
              <div className={styles.updateInfo}>
                <div className={styles.updateTitleRow}>
                  <span className={styles.updateTitle}>{novel.title}</span>
                  {novel.isNew && <span className={styles.newBadge}>NEW</span>}
                </div>
                <p className={styles.updateMeta}>by {novel.author}</p>
                <div className={styles.updateTags}>
                  {novel.genres.slice(0, 4).map((genre) => <span key={genre} className={styles.tag}>{genre}</span>)}
                </div>
              </div>
              <div className={styles.updateStats}>
                <span><IconClock size={13} /> {novel.lastUpdate}</span>
                <span><IconStar size={13} fill="currentColor" /> {novel.rating || 'N/A'}</span>
                <span>Ch. {novel.chapters}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <aside className={styles.aside}>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Update Alerts</h3>
          <p className={styles.panelText}>Follow novels from their detail page to receive chapter notifications.</p>
          <Link to="/settings" className={styles.enableNotificationsBtn}><IconBell size={16} /> Notification settings</Link>
        </div>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Quick Picks</h3>
          {novels.slice(0, 5).map((novel) => (
            <Link key={novel.id} to={`/novel/${novel.slug}`} className={styles.miniNovelRow}>
              <IconBookmark size={14} />
              <span>{novel.title}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
