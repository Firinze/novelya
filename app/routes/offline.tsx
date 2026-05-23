import { IconWifi, IconRefresh } from '@tabler/icons-react';
import styles from './system-page.module.css';

export function meta() {
  return [{ title: 'Offline — Novelya' }];
}

export default function OfflinePage() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.iconWrap}><IconWifi size={48} className={styles.systemIcon} /></div>
        <h1 className={styles.title}>You're offline</h1>
        <p className={styles.desc}>Tu es hors ligne. Les pages deja chargees restent disponibles.</p>
        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={() => window.location.reload()}>
            <IconRefresh size={16} /> Reessayer
          </button>
        </div>
      </div>
    </div>
  );
}
