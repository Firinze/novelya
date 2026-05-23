import { Link } from 'react-router';
import { IconHome, IconSearch, IconBook } from '@tabler/icons-react';
import styles from './system-page.module.css';

export function meta() {
  return [{ title: '404 — Page Not Found — Novelya' }];
}

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.errorCode}>404</div>
        <h1 className={styles.title}>Page Not Found</h1>
        <p className={styles.desc}>The page you're looking for doesn't exist or has been moved.</p>
        <div className={styles.actions}>
          <Link to="/home" className={styles.primaryBtn}><IconHome size={16} /> Go Home</Link>
          <Link to="/explore" className={styles.secondaryBtn}><IconSearch size={16} /> Explore Novels</Link>
        </div>
        <div className={styles.suggestions}>
          <p className={styles.suggestTitle}>You might like</p>
          <div className={styles.suggestLinks}>
            <Link to="/trending" className={styles.suggestLink}><IconBook size={14} /> Trending Novels</Link>
            <Link to="/latest" className={styles.suggestLink}><IconBook size={14} /> Latest Updates</Link>
            <Link to="/library" className={styles.suggestLink}><IconBook size={14} /> My Library</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
