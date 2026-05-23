import { NavLink, Link } from 'react-router';
import {
  IconHome,
  IconCompass,
  IconBooks,
  IconBell,
  IconUser,
  IconBook,
  IconCheck,
  IconHeart,
  IconClock,
  IconX,
  IconHistory,
  IconSword,
  IconMap,
  IconSparkles,
  IconFlame,
  IconRocket,
  IconDroplet,
  IconRefresh,
  IconDeviceMobile,
  IconChevronDown,
} from '@tabler/icons-react';
import styles from './novelya-sidebar.module.css';

const mainNav = [
  { to: '/home', label: 'Home', icon: IconHome },
  { to: '/explore', label: 'Explore', icon: IconCompass },
  { to: '/library', label: 'Library', icon: IconBooks },
  { to: '/notifications', label: 'Notifications', icon: IconBell, badge: 3 },
  { to: '/profile', label: 'Profile', icon: IconUser },
];

const libraryNav = [
  { to: '/library/reading', label: 'Reading', icon: IconBook },
  { to: '/library/completed', label: 'Completed', icon: IconCheck },
  { to: '/library/favorites', label: 'Favorites', icon: IconHeart },
  { to: '/library/planned', label: 'Planned', icon: IconClock },
  { to: '/library/dropped', label: 'Dropped', icon: IconX },
  { to: '/library/history', label: 'History', icon: IconHistory },
];

const categories = [
  { to: '/category/action', label: 'Action', icon: IconSword },
  { to: '/category/adventure', label: 'Adventure', icon: IconMap },
  { to: '/category/fantasy', label: 'Fantasy', icon: IconSparkles },
  { to: '/category/romance', label: 'Romance', icon: IconHeart },
  { to: '/category/sci-fi', label: 'Sci-Fi', icon: IconRocket },
  { to: '/category/cultivation', label: 'Cultivation', icon: IconDroplet },
  { to: '/category/system', label: 'System', icon: IconFlame },
  { to: '/category/reincarnation', label: 'Reincarnation', icon: IconRefresh },
];

export function NovelyaSidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Link to="/" className={styles.logoLink}>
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

        <p className={styles.sectionLabel}>Categories</p>
        <ul className={styles.navList}>
          {categories.map(({ to, label, icon: Icon }) => (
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
          <li>
            <button className={`${styles.navItem} ${styles.subItem} ${styles.moreBtn}`}>
              <IconChevronDown size={16} />
              <span className={styles.navLabel}>More</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className={styles.footer}>
        <Link to="/" className={styles.footerApp}>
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
