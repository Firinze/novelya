import { useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import { IconSun, IconMoon, IconDeviceDesktop, IconChevronLeft } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { getProfileData, updateSettings } from '~/models/novelya.server';
import styles from './settings-appearance.module.css';

export function meta() {
  return [{ title: 'Appearance - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  return getProfileData(request);
}

export async function action({ request }: { request: Request }) {
  await updateSettings(await request.formData(), request);
  return redirect('/settings/appearance');
}

const accentColors = [
  { id: '#7C4DFF', color: '#7C4DFF', label: 'Purple' },
  { id: '#4DA3FF', color: '#4DA3FF', label: 'Blue' },
  { id: '#FF4DA3', color: '#FF4DA3', label: 'Pink' },
  { id: '#32D583', color: '#32D583', label: 'Green' },
  { id: '#FFB547', color: '#FFB547', label: 'Orange' },
];

export default function SettingsAppearancePage() {
  const { settings } = useLoaderData<typeof loader>();
  const { resolvedScheme: scheme, setColorScheme } = useColorScheme();
  const [theme, setTheme] = useState(settings?.theme ?? 'system');
  const [fontSize, setFontSize] = useState('medium');
  const [accent, setAccent] = useState(settings?.accentColor ?? '#7C4DFF');
  const [saved, setSaved] = useState(false);

  const themes = [
    { id: 'dark', label: 'Dark', desc: 'Premium night experience', icon: IconMoon },
    { id: 'light', label: 'Light', desc: 'Clean and bright', icon: IconSun },
    { id: 'system', label: 'System', desc: 'Follow device', icon: IconDeviceDesktop },
  ] as const;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/settings" className={styles.backLink}>
          <IconChevronLeft size={18} /> Settings
        </Link>
        <h1 className={styles.pageTitle}>Appearance</h1>
      </div>

      <Form method="post" className={styles.sections}>
        <input type="hidden" name="theme" value={theme} />
        <input type="hidden" name="accentColor" value={accent} />
        <input type="hidden" name="readerFontFamily" value={settings?.readerFontFamily ?? 'Merriweather'} />
        <input type="hidden" name="readerFontSize" value={settings?.readerFontSize ?? 20} />
        <input type="hidden" name="readerLineHeight" value={settings?.readerLineHeight ?? '1.70'} />
        <input type="hidden" name="readerWidth" value={settings?.readerWidth ?? 760} />
        <input type="hidden" name="readerTheme" value={settings?.readerTheme ?? 'night'} />
        <input type="hidden" name="defaultReadingMode" value={settings?.defaultReadingMode ?? 'scroll'} />
        <input type="hidden" name="focusMode" value={settings?.focusMode ? 'on' : ''} />
        <input type="hidden" name="autoScroll" value={settings?.autoScroll ? 'on' : ''} />
        <input type="hidden" name="highlightQuotes" value={settings?.highlightQuotes ? 'on' : ''} />
        <input type="hidden" name="notificationsEnabled" value={settings?.notificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="chapterAlertsEnabled" value={settings?.chapterAlertsEnabled ? 'on' : ''} />
        <input type="hidden" name="emailNotificationsEnabled" value={settings?.emailNotificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="pushNotificationsEnabled" value={settings?.pushNotificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="offlineReadingEnabled" value={settings?.offlineReadingEnabled ? 'on' : ''} />

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Theme</h2>
          <div className={styles.themeGrid}>
            {themes.map(({ id, label, desc, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`${styles.themeCard} ${theme === id || (theme === 'system' && scheme === id) ? styles.themeCardActive : ''}`}
                onClick={() => {
                  setTheme(id);
                  setColorScheme(id);
                  setSaved(false);
                }}
              >
                <Icon size={24} className={styles.themeIcon} />
                <p className={styles.themeLabel}>{label}</p>
                <p className={styles.themeDesc}>{desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Accent Color</h2>
          <div className={styles.accentRow}>
            {accentColors.map(({ id, color, label }) => (
              <button
                key={id}
                type="button"
                className={`${styles.accentBtn} ${accent === id ? styles.accentBtnActive : ''}`}
                onClick={() => {
                  setAccent(id);
                  setSaved(false);
                }}
                aria-label={label}
                style={{ background: color }}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Interface Font Size</h2>
          <div className={styles.fontSizeRow}>
            {['small', 'medium', 'large'].map((size) => (
              <button
                key={size}
                type="button"
                className={`${styles.fontSizeBtn} ${fontSize === size ? styles.fontSizeBtnActive : ''}`}
                onClick={() => {
                  setFontSize(size);
                  setSaved(false);
                }}
              >
                {size.charAt(0).toUpperCase() + size.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className={styles.saveBtn} onClick={() => setSaved(true)}>
          {saved ? 'Appearance Saved' : 'Save Appearance'}
        </button>
      </Form>
    </div>
  );
}
