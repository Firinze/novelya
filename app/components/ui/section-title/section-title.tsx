import { Link } from 'react-router';
import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import styles from './section-title.module.css';

interface SectionTitleProps {
  title: string;
  icon?: ReactNode;
  viewAllHref?: string;
  viewAllLabel?: string;
  subtitle?: string;
}

export function SectionTitle({ title, icon, viewAllHref, viewAllLabel = 'View all', subtitle }: SectionTitleProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.left}>
        <div className={styles.titleRow}>
          {icon && <span className={styles.icon}>{icon}</span>}
          <h2 className={styles.title}>{title}</h2>
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {viewAllHref && (
        <Link to={viewAllHref} className={styles.viewAll}>
          {viewAllLabel}
          <IconChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}
