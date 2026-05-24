import { useState } from 'react';
import { Form, Link, NavLink, redirect, useLoaderData } from 'react-router';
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
import { getProfileData, updateSettings } from '~/models/novelya.server';
import { destroyUserSession } from '~/lib/session.server';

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

export async function loader({ request }: { request: Request }) {
  return getProfileData(request);
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  if (formData.get('intent') === 'logout') {
    return destroyUserSession();
  }

  await updateSettings(formData, request);
  return redirect('/settings');
}

export default function SettingsPage() {
  const data = useLoaderData<typeof loader>();
  const [notifications, setNotifications] = useState(Boolean(data.settings?.notificationsEnabled));
  const [offlineMode, setOfflineMode] = useState(Boolean(data.settings?.offlineReadingEnabled));
  const [chapterAlerts, setChapterAlerts] = useState(Boolean(data.settings?.chapterAlertsEnabled));
  const [streakReminders, setStreakReminders] = useState(false);
  const [saved, setSaved] = useState(false);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
              <button key={id} className={styles.navItem} onClick={() => scrollToSection(id)}>
                <Icon size={18} />
                <span>{label}</span>
                <IconChevronRight size={14} className={styles.navChevron} />
              </button>
            )
          ))}
          <Form method="post">
            <button className={`${styles.navItem} ${styles.logoutItem}`} name="intent" value="logout">
              <IconLogout size={18} />
              <span>Logout</span>
            </button>
          </Form>
        </nav>

        <Form method="post" className={styles.content}>
          {/* Account */}
          <section id="account" className={styles.section}>
            <h2 className={styles.sectionTitle}>Account</h2>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="username">Username</label>
              <input id="username" type="text" value={data.user.username} className={styles.input} readOnly />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="email">Email</label>
              <input id="email" type="email" value={data.user.email} className={styles.input} readOnly />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="password">New Password</label>
              <input id="password" type="password" placeholder="Leave blank to keep current" className={styles.input} />
            </div>
            <input type="hidden" name="theme" value={data.settings?.theme ?? 'system'} />
            <input type="hidden" name="accentColor" value={data.settings?.accentColor ?? '#7C4DFF'} />
            <input type="hidden" name="readerFontFamily" value={data.settings?.readerFontFamily ?? 'Merriweather'} />
            <input type="hidden" name="readerFontSize" value={data.settings?.readerFontSize ?? 20} />
            <input type="hidden" name="readerLineHeight" value={data.settings?.readerLineHeight ?? '1.70'} />
            <input type="hidden" name="readerWidth" value={data.settings?.readerWidth ?? 760} />
            <input type="hidden" name="readerTheme" value={data.settings?.readerTheme ?? 'night'} />
            <input type="hidden" name="defaultReadingMode" value={data.settings?.defaultReadingMode ?? 'scroll'} />
            <input type="hidden" name="highlightQuotes" value={data.settings?.highlightQuotes ? 'on' : ''} />
            <input type="hidden" name="notificationsEnabled" value={notifications ? 'on' : ''} />
            <input type="hidden" name="chapterAlertsEnabled" value={chapterAlerts ? 'on' : ''} />
            <input type="hidden" name="offlineReadingEnabled" value={offlineMode ? 'on' : ''} />
            <button className={styles.saveBtn} onClick={() => setSaved(true)}>
              {saved ? 'Changes Saved' : 'Save Changes'}
            </button>
          </section>

          {/* Notifications */}
          <section id="notifications" className={styles.section}>
            <h2 className={styles.sectionTitle}>Notifications</h2>
            {[
              { label: 'Notifications', desc: 'Master switch for Novelya notifications', val: notifications, set: setNotifications },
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
                  type="button"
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
          <section id="privacy" className={styles.section}>
            <h2 className={styles.sectionTitle}>Privacy</h2>
            <div className={styles.quickLinks}>
              <Link to="/profile" className={styles.quickLink}>
                <IconShield size={18} />
                <span>Manage public profile</span>
                <IconChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--color-text-muted)' }} />
              </Link>
            </div>
          </section>

          <section id="offline" className={styles.section}>
            <h2 className={styles.sectionTitle}>PWA / Offline</h2>
            <div className={styles.quickLinks}>
              <Link to="/offline" className={styles.quickLink}>
                <IconDownload size={18} />
                <span>Offline status page</span>
                <IconChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--color-text-muted)' }} />
              </Link>
            </div>
          </section>

          <section id="language" className={styles.section}>
            <h2 className={styles.sectionTitle}>Language</h2>
            <div className={styles.quickLinks}>
              <button type="button" className={styles.quickLink} onClick={() => setSaved(true)}>
                <IconLanguage size={18} />
                <span>English</span>
                <IconChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--color-text-muted)' }} />
              </button>
            </div>
          </section>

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
        </Form>
      </div>
    </div>
  );
}
