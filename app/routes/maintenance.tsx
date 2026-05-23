import { IconTool, IconRefresh } from '@tabler/icons-react';
import styles from './system-page.module.css';

export function meta() {
  return [{ title: 'Maintenance — Novelya' }];
}

export default function MaintenancePage() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.iconWrap} style={{ background: 'rgba(255, 181, 71, 0.1)', color: 'var(--color-warning)' }}>
          <IconTool size={48} />
        </div>
        <h1 className={styles.title}>Under Maintenance</h1>
        <p className={styles.desc}>We're improving Novelya for a better reading experience. We'll be back shortly.</p>
        <p className={styles.desc} style={{ fontSize: '13px', marginTop: '-8px' }}>Estimated time: 30 minutes</p>
        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={() => window.location.reload()}>
            <IconRefresh size={16} /> Check Again
          </button>
        </div>
      </div>
    </div>
  );
}
