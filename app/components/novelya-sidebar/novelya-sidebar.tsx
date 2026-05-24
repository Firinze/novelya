import { NavLink, Link } from 'react-router';
import {
  IconDeviceMobile,
} from '@tabler/icons-react';
import { categoryNav, discoveryNav, libraryNav, mainNav } from '~/data/navigation';
import styles from './novelya-sidebar.module.css';

export function NovelyaSidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Link to="/home" className={styles.logoLink}>
          <img src="/logo_sombre.png" alt="Novelya" className={styles.logoImg} />
        </Link>
      </div>

      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {mainNav.map(({ to, label, icon: Icon, badge }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={20} />
                <span className={styles.navLabel}>{label}</span>
                {badge && <span className={styles.badge}>{badge}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={styles.divider} />

        <p className={styles.sectionLabel}>Library</p>
        <ul className={styles.navList}>
          {libraryNav.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) => `${styles.navItem} ${styles.subItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={16} />
                <span className={styles.navLabel}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={styles.divider} />

        <p className={styles.sectionLabel}>Discover</p>
        <ul className={styles.navList}>
          {discoveryNav.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `${styles.navItem} ${styles.subItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={16} />
                <span className={styles.navLabel}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={styles.divider} />

        <p className={styles.sectionLabel}>Categories</p>
        <ul className={styles.navList}>
          {categoryNav.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `${styles.navItem} ${styles.subItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={16} />
                <span className={styles.navLabel}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.footer}>
        <Link to="/settings" className={styles.footerApp}>
          <IconDeviceMobile size={16} />
          <div>
            <p className={styles.footerTitle}>Get the App</p>
            <p className={styles.footerSub}>Read anytime, anywhere.</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
