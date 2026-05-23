import { useState } from 'react';
import { Link } from 'react-router';
import { IconChevronLeft } from '@tabler/icons-react';
import styles from './settings-reader.module.css';

export function meta() {
  return [{ title: 'Reader Preferences — Novelya' }];
}

export default function SettingsReaderPage() {
  const [fontSize, setFontSize] = useState(18);
  const [fontFamily, setFontFamily] = useState('Merriweather');
  const [lineHeight, setLineHeight] = useState(1.8);
  const [readerWidth, setReaderWidth] = useState(680);
  const [defaultTheme, setDefaultTheme] = useState('night');
  const [focusDefault, setFocusDefault] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/settings" className={styles.backLink}><IconChevronLeft size={18} /> Settings</Link>
        <h1 className={styles.pageTitle}>Reader Preferences</h1>
      </div>

      <div className={styles.sections}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Font</h2>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="font-family">Font Family</label>
            <select id="font-family" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className={styles.select}>
              {['Merriweather', 'Literata', 'Georgia', 'Inter', 'Lora'].map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Font Size: {fontSize}px</label>
            <div className={styles.sliderRow}>
              <button className={styles.sliderBtn} onClick={() => setFontSize(Math.max(14, fontSize - 2))} aria-label="Decrease">A-</button>
              <input type="range" min={14} max={28} step={2} value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className={styles.slider} aria-label="Font size" />
              <button className={styles.sliderBtn} onClick={() => setFontSize(Math.min(28, fontSize + 2))} aria-label="Increase">A+</button>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Layout</h2>
          <div className={styles.formGroup}>
            <label className={styles.label}>Line Height: {lineHeight}</label>
            <input type="range" min={1.4} max={2.4} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(parseFloat(e.target.value))} className={styles.slider} aria-label="Line height" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Reader Width: {readerWidth}px</label>
            <input type="range" min={480} max={960} step={40} value={readerWidth} onChange={(e) => setReaderWidth(parseInt(e.target.value))} className={styles.slider} aria-label="Reader width" />
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Default Theme</h2>
          <div className={styles.themeRow}>
            {['night', 'day', 'sepia'].map((t) => (
              <button key={t} className={`${styles.themeBtn} ${defaultTheme === t ? styles.themeBtnActive : ''}`} onClick={() => setDefaultTheme(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Behavior</h2>
          <div className={styles.toggleRow}>
            <div>
              <p className={styles.toggleLabel}>Enable Focus Mode by default</p>
              <p className={styles.toggleDesc}>Start reading in distraction-free mode</p>
            </div>
            <button className={`${styles.toggle} ${focusDefault ? styles.toggleOn : ''}`} onClick={() => setFocusDefault(!focusDefault)} role="switch" aria-checked={focusDefault} aria-label="Focus mode default">
              <span className={styles.toggleThumb} />
            </button>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Preview</h2>
          <div
            className={styles.preview}
            style={{
              fontFamily: fontFamily + ', serif',
              fontSize: `${fontSize}px`,
              lineHeight: lineHeight,
              maxWidth: Math.min(readerWidth, 500),
            }}
          >
            <p>The wind howled across the barren plains, carrying the scent of ash and ruin. In the distance, a lone figure stood atop the ruins of an ancient keep.</p>
          </div>
        </div>

        <button className={styles.saveBtn}>Save Reader Settings</button>
      </div>
    </div>
  );
}
