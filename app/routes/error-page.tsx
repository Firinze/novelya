import { Link } from 'react-router';
import { IconAlertTriangle, IconHome, IconRefresh } from '@tabler/icons-react';
import styles from './system-page.module.css';

export function meta() {
  return [{ title: '500 — Server Error — Novelya' }];
}

export default function ErrorPage() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.iconWrap} style={{ background: 'rgba(255, 93, 115, 0.1)', color: 'var(--color-danger)' }}>
          <IconAlertTriangle size={48} />
        </div>
        <div className={styles.errorCode} style={{ color: 'var(--color-danger)' }}>500</div>
        <h1 className={styles.title}>Server Error</h1>
        <p className={styles.desc}>Something went wrong on our end. We're working to fix it. Please try again in a moment.</p>
        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={() => window.location.reload()}>
            <IconRefresh size={16} /> Try Again
          </button>
          <Link to="/home" className={styles.secondaryBtn}><IconHome size={16} /> Go Home</Link>
        </div>
      </div>
    </div>
  );
}
