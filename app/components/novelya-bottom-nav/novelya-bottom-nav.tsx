import { useState } from 'react';
import { NavLink, Link } from 'react-router';
import {
  IconHome,
  IconCompass,
  IconBooks,
  IconBell,
  IconMenu2,
  IconX,
  IconBook,
  IconCheck,
  IconHeart,
  IconClock,
  IconHistory,
  IconSword,
  IconMap,
  IconSparkles,
  IconRocket,
  IconDroplet,
  IconFlame,
  IconRefresh,
} from '@tabler/icons-react';
import styles from './novelya-bottom-nav.module.css';

const navItems = [
  { to: '/home', label: 'Home', icon: IconHome },
  { to: '/explore', label: 'Explore', icon: IconCompass },
  { to: '/library', label: 'Library', icon: IconBooks },
  { to: '/notifications', label: 'Notifications', icon: IconBell },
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

export function NovelyaBottomNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Expanded Drawer overlay */}
      {isOpen && (
        <div className={styles.drawerOverlay} onClick={() => setIsOpen(false)}>
          <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <span className={styles.drawerTitle}>More Menu</span>
              <button className={styles.closeBtn} onClick={() => setIsOpen(false)} aria-label="Close menu">
                <IconX size={20} />
              </button>
            </div>

            <div className={styles.drawerContent}>
              <div className={styles.section}>
                <p className={styles.sectionLabel}>Library Tabs</p>
                <div className={styles.grid}>
                  {libraryNav.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      className={styles.drawerLink}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon size={16} />
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className={styles.section}>
                <p className={styles.sectionLabel}>Categories</p>
                <div className={styles.grid}>
                  {categories.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      className={styles.drawerLink}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon size={16} />
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav Bar */}
      <nav className={styles.bottomNav} aria-label="Main navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            aria-label={label}
          >
            <Icon size={22} />
            <span className={styles.label}>{label}</span>
          </NavLink>
        ))}

        {/* More Button */}
        <button
          className={`${styles.navItem} ${isOpen ? styles.active : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="More options"
        >
          <IconMenu2 size={22} />
          <span className={styles.label}>More</span>
        </button>
      </nav>
    </>
  );
}
