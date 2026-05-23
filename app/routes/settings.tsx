import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import {
  IconUser,
  IconPalette,
  IconBook,
  IconBell,
  IconShield,
  IconDownload,
  IconLanguage,
  IconLogout,
  IconChevronRight,
} from '@tabler/icons-react';
import styles from './settings.module.css';

export function meta() {
  return [{ title: 'Settings — Novelya' }];
}

const sections = [
  { id: 'account', label: 'Account', icon: IconUser },
  { id: 'appearance', label: 'Appearance', icon: IconPalette, href: '/settings/appearance' },
  { id: 'reader', label: 'Reader Preferences', icon: IconBook, href: '/settings/reader' },
  { id: 'notifications', label: 'Notifications', icon: IconBell },
  { id: 'privacy', label: 'Privacy', icon: IconShield },
  { id: 'offline', label: 'PWA / Offline', icon: IconDownload },
  { id: 'language', label: 'Language', icon: IconLanguage },
];

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [chapterAlerts, setChapterAlerts] = useState(true);
  const [streakReminders, setStreakReminders] = useState(false);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Settings</h1>

      <div className={styles.layout}>
        <nav className={styles.sidebar}>
          {sections.map(({ id, label, icon: Icon, href }) => (
            href ? (
              <NavLink key={id} to={href} className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ''}`}>
                <Icon size={18} />
                <span>{label}</span>
                <IconChevronRight size={14} className={styles.navChevron} />
              </NavLink>
            ) : (
              <button key={id} className={styles.navItem}>
                <Icon size={18} />
                <span>{label}</span>
                <IconChevronRight size={14} className={styles.navChevron} />
              </button>
            )
          ))}
          <button className={`${styles.navItem} ${styles.logoutItem}`}>
            <IconLogout size={18} />
            <span>Logout</span>
          </button>
        </nav>

        <div className={styles.content}>
          {/* Account */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Account</h2>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="username">Username</label>
              <input id="username" type="text" defaultValue="NightReader" className={styles.input} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="email">Email</label>
              <input id="email" type="email" defaultValue="reader@novelya.com" className={styles.input} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="password">New Password</label>
              <input id="password" type="password" placeholder="Leave blank to keep current" className={styles.input} />
            </div>
            <button className={styles.saveBtn}>Save Changes</button>
          </section>

          {/* Notifications */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Notifications</h2>
            {[
              { label: 'New chapter alerts', desc: 'Get notified when followed novels update', val: chapterAlerts, set: setChapterAlerts },
              { label: 'Streak reminders', desc: 'Daily reminders to maintain your streak', val: streakReminders, set: setStreakReminders },
              { label: 'Offline reading', desc: 'Cache novels for reading without internet', val: offlineMode, set: setOfflineMode },
            ].map(({ label, desc, val, set }) => (
              <div key={label} className={styles.toggleRow}>
                <div>
                  <p className={styles.toggleLabel}>{label}</p>
                  <p className={styles.toggleDesc}>{desc}</p>
                </div>
                <button
                  className={`${styles.toggle} ${val ? styles.toggleOn : ''}`}
                  onClick={() => set(!val)}
                  role="switch"
                  aria-checked={val}
                  aria-label={label}
                >
                  <span className={styles.toggleThumb} />
                </button>
              </div>
            ))}
          </section>

          {/* Quick Links */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Quick Access</h2>
            <div className={styles.quickLinks}>
              <Link to="/settings/appearance" className={styles.quickLink}>
                <IconPalette size={18} />
                <span>Appearance Settings</span>
                <IconChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--color-text-muted)' }} />
              </Link>
              <Link to="/settings/reader" className={styles.quickLink}>
                <IconBook size={18} />
                <span>Reader Preferences</span>
                <IconChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--color-text-muted)' }} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
