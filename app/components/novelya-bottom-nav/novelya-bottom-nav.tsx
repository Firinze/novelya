import { useState } from 'react';
import { NavLink, Link } from 'react-router';
import {
  IconMenu2,
  IconX,
} from '@tabler/icons-react';
import { categoryNav, discoveryNav, libraryNav, mainNav, settingsNav } from '~/data/navigation';
import styles from './novelya-bottom-nav.module.css';

const navItems = mainNav.filter(({ to }) => ['/home', '/explore', '/library', '/notifications'].includes(to));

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
                <p className={styles.sectionLabel}>Discover</p>
                <div className={styles.grid}>
                  {discoveryNav.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} className={styles.drawerLink} onClick={() => setIsOpen(false)}>
                      <Icon size={16} />
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              </div>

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
                  {categoryNav.map(({ to, label, icon: Icon }) => (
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
                <p className={styles.sectionLabel}>Account</p>
                <div className={styles.grid}>
                  {[mainNav.find(({ to }) => to === '/profile')!, ...settingsNav].map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} className={styles.drawerLink} onClick={() => setIsOpen(false)}>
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
