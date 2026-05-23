import { useState } from 'react';
import { Link } from 'react-router';
import { IconSun, IconMoon, IconDeviceDesktop, IconChevronLeft } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './settings-appearance.module.css';

export function meta() {
  return [{ title: 'Appearance — Novelya' }];
}

const accentColors = [
  { id: 'purple', color: '#7C4DFF', label: 'Purple' },
  { id: 'blue', color: '#4DA3FF', label: 'Blue' },
  { id: 'pink', color: '#FF4DA3', label: 'Pink' },
  { id: 'green', color: '#32D583', label: 'Green' },
  { id: 'orange', color: '#FFB547', label: 'Orange' },
];

export default function SettingsAppearancePage() {
  const { resolvedScheme: scheme, setColorScheme } = useColorScheme();
  const [fontSize, setFontSize] = useState('medium');
  const [accent, setAccent] = useState('purple');

  const themes = [
    { id: 'dark', label: 'Dark', desc: 'Premium night experience', icon: IconMoon },
    { id: 'light', label: 'Light', desc: 'Clean and bright', icon: IconSun },
    { id: 'system', label: 'System', desc: 'Follow device', icon: IconDeviceDesktop },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/settings" className={styles.backLink}>
          <IconChevronLeft size={18} /> Settings
        </Link>
        <h1 className={styles.pageTitle}>Appearance</h1>
      </div>

      <div className={styles.sections}>
        {/* Theme */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Theme</h2>
          <div className={styles.themeGrid}>
            {themes.map(({ id, label, desc, icon: Icon }) => (
              <button
                key={id}
                className={`${styles.themeCard} ${scheme === id || (id === 'dark' && scheme === 'dark') || (id === 'light' && scheme === 'light') ? styles.themeCardActive : ''}`}
                onClick={() => setColorScheme(id as 'light' | 'dark' | 'system')}
              >
                <Icon size={24} className={styles.themeIcon} />
                <p className={styles.themeLabel}>{label}</p>
                <p className={styles.themeDesc}>{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Accent Color</h2>
          <div className={styles.accentRow}>
            {accentColors.map(({ id, color, label }) => (
              <button
                key={id}
                className={`${styles.accentBtn} ${accent === id ? styles.accentBtnActive : ''}`}
                onClick={() => setAccent(id)}
                aria-label={label}
                style={{ background: color }}
              />
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Interface Font Size</h2>
          <div className={styles.fontSizeRow}>
            {['small', 'medium', 'large'].map((size) => (
              <button
                key={size}
                className={`${styles.fontSizeBtn} ${fontSize === size ? styles.fontSizeBtnActive : ''}`}
                onClick={() => setFontSize(size)}
              >
                {size.charAt(0).toUpperCase() + size.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button className={styles.saveBtn}>Save Appearance</button>
      </div>
    </div>
  );
}
