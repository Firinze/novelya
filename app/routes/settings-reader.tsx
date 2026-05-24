import { useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import { IconChevronLeft } from '@tabler/icons-react';
import { getProfileData, updateSettings } from '~/models/novelya.server';
import styles from './settings-reader.module.css';

export function meta() {
  return [{ title: 'Reader Preferences - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  return getProfileData(request);
}

export async function action({ request }: { request: Request }) {
  await updateSettings(await request.formData(), request);
  return redirect('/settings/reader');
}

export default function SettingsReaderPage() {
  const { settings } = useLoaderData<typeof loader>();
  const [fontSize, setFontSize] = useState(settings?.readerFontSize ?? 20);
  const [fontFamily, setFontFamily] = useState(settings?.readerFontFamily ?? 'Merriweather');
  const [lineHeight, setLineHeight] = useState(Number(settings?.readerLineHeight ?? 1.7));
  const [readerWidth, setReaderWidth] = useState(settings?.readerWidth ?? 760);
  const [defaultTheme, setDefaultTheme] = useState(settings?.readerTheme ?? 'night');
  const [focusDefault, setFocusDefault] = useState(Boolean(settings?.focusMode));
  const [autoScroll, setAutoScroll] = useState(Boolean(settings?.autoScroll));
  const [highlightQuotes, setHighlightQuotes] = useState(Boolean(settings?.highlightQuotes ?? true));
  const [saved, setSaved] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/settings" className={styles.backLink}><IconChevronLeft size={18} /> Settings</Link>
        <h1 className={styles.pageTitle}>Reader Preferences</h1>
      </div>

      <Form method="post" className={styles.sections}>
        <input type="hidden" name="theme" value={settings?.theme ?? 'system'} />
        <input type="hidden" name="accentColor" value={settings?.accentColor ?? '#7C4DFF'} />
        <input type="hidden" name="readerFontFamily" value={fontFamily} />
        <input type="hidden" name="readerFontSize" value={fontSize} />
        <input type="hidden" name="readerLineHeight" value={lineHeight.toFixed(2)} />
        <input type="hidden" name="readerWidth" value={readerWidth} />
        <input type="hidden" name="readerTheme" value={defaultTheme} />
        <input type="hidden" name="defaultReadingMode" value={settings?.defaultReadingMode ?? 'scroll'} />
        <input type="hidden" name="focusMode" value={focusDefault ? 'on' : ''} />
        <input type="hidden" name="autoScroll" value={autoScroll ? 'on' : ''} />
        <input type="hidden" name="highlightQuotes" value={highlightQuotes ? 'on' : ''} />
        <input type="hidden" name="notificationsEnabled" value={settings?.notificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="chapterAlertsEnabled" value={settings?.chapterAlertsEnabled ? 'on' : ''} />
        <input type="hidden" name="emailNotificationsEnabled" value={settings?.emailNotificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="pushNotificationsEnabled" value={settings?.pushNotificationsEnabled ? 'on' : ''} />
        <input type="hidden" name="offlineReadingEnabled" value={settings?.offlineReadingEnabled ? 'on' : ''} />

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Font</h2>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="font-family">Font Family</label>
            <select id="font-family" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className={styles.select}>
              {['Merriweather', 'Literata', 'Georgia', 'Inter', 'Lora'].map((font) => <option key={font}>{font}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Font Size: {fontSize}px</label>
            <div className={styles.sliderRow}>
              <button type="button" className={styles.sliderBtn} onClick={() => setFontSize(Math.max(14, fontSize - 2))} aria-label="Decrease">A-</button>
              <input type="range" min={14} max={32} step={1} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className={styles.slider} aria-label="Font size" />
              <button type="button" className={styles.sliderBtn} onClick={() => setFontSize(Math.min(32, fontSize + 2))} aria-label="Increase">A+</button>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Layout</h2>
          <div className={styles.formGroup}>
            <label className={styles.label}>Line Height: {lineHeight.toFixed(1)}</label>
            <input type="range" min={1.2} max={2.6} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} className={styles.slider} aria-label="Line height" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Reader Width: {readerWidth}px</label>
            <input type="range" min={480} max={1040} step={40} value={readerWidth} onChange={(e) => setReaderWidth(Number(e.target.value))} className={styles.slider} aria-label="Reader width" />
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Default Theme</h2>
          <div className={styles.themeRow}>
            {['night', 'white', 'sepia', 'green'].map((theme) => (
              <button key={theme} type="button" className={`${styles.themeBtn} ${defaultTheme === theme ? styles.themeBtnActive : ''}`} onClick={() => setDefaultTheme(theme)}>
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Behavior</h2>
          {[
            { label: 'Enable Focus Mode by default', desc: 'Start reading in distraction-free mode', value: focusDefault, set: setFocusDefault },
            { label: 'Auto scroll by default', desc: 'Keep the reader moving automatically when enabled', value: autoScroll, set: setAutoScroll },
            { label: 'Highlight quotes', desc: 'Keep quoted passages visually distinct where supported', value: highlightQuotes, set: setHighlightQuotes },
          ].map(({ label, desc, value, set }) => (
            <div key={label} className={styles.toggleRow}>
              <div>
                <p className={styles.toggleLabel}>{label}</p>
                <p className={styles.toggleDesc}>{desc}</p>
              </div>
              <button type="button" className={`${styles.toggle} ${value ? styles.toggleOn : ''}`} onClick={() => set(!value)} role="switch" aria-checked={value} aria-label={label}>
                <span className={styles.toggleThumb} />
              </button>
            </div>
          ))}
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Preview</h2>
          <div
            className={styles.preview}
            style={{
              fontFamily: `${fontFamily}, serif`,
              fontSize: `${fontSize}px`,
              lineHeight,
              maxWidth: Math.min(readerWidth, 500),
            }}
          >
            <p>The wind howled across the barren plains, carrying the scent of ash and ruin. In the distance, a lone figure stood atop the ruins of an ancient keep.</p>
          </div>
        </div>

        <button type="submit" className={styles.saveBtn} onClick={() => setSaved(true)}>
          {saved ? 'Reader Settings Saved' : 'Save Reader Settings'}
        </button>
      </Form>
    </div>
  );
}
