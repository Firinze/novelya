import { useState, useEffect, useRef } from 'react';
import { Link, redirect, useLoaderData } from 'react-router';
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronDown,
  IconSettings,
  IconList,
  IconMaximize,
  IconMinimize,
  IconSun,
  IconMoon,
  IconAlignLeft,
  IconAlignCenter,
  IconAlignJustified,
  IconBookmark,
  IconDots,
  IconBell,
  // IconMessage,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import { getReaderData, recordReadingHeartbeat } from '~/models/novelya.server';
import styles from './reader.module.css';

export function meta() {
  return [{ title: 'Reader — Novelya' }];
}

const fonts = ['Lora', 'Merriweather', 'Georgia', 'Inter'];

const themes = [
  { id: 'white', bg: '#FFFFFF', text: '#111827' },
  { id: 'sepia', bg: '#F5E6C8', text: '#3D2B1A' },
  { id: 'night', bg: '#0B1020', text: '#E8E8F0' },
  { id: 'green', bg: '#E2F0D9', text: '#2C4C1E' },
];

const fontFamilies: Record<string, string> = {
  Lora: "'Lora', 'Merriweather', serif",
  Merriweather: "'Merriweather', serif",
  Georgia: 'Georgia, serif',
  Inter: "'Inter', sans-serif",
  Literata: "'Literata', 'Merriweather', serif",
};

export async function loader({ params, request }: { params: { slug: string; chapter: string }; request: Request }) {
  const data = await getReaderData(params.slug, params.chapter, request);
  if (data.novel.slug !== params.slug) {
    throw redirect(`/reader/${data.novel.slug}/${data.chapter.number}`);
  }
  return data;
}

export async function action({ request, params }: { request: Request; params: { slug: string; chapter: string } }) {
  await recordReadingHeartbeat(params.slug, params.chapter, await request.formData(), request);
  return { ok: true };
}

export default function ReaderPage() {
  const { user, novel, chapter, previous, next, settings, unreadCount } = useLoaderData<typeof loader>();
  const chapterNum = chapter.number;
  const savedTheme = themes.some((theme) => theme.id === settings?.readerTheme) ? String(settings?.readerTheme) : 'night';
  const chapterTitle = chapter.title.trim().toLowerCase() === novel.title.trim().toLowerCase()
    ? `Chapter ${chapterNum}`
    : chapter.title;

  const [focusMode, setFocusMode] = useState(Boolean(settings?.focusMode));
  const [showSettings, setShowSettings] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(settings?.readerFontSize ?? 18);
  const [lineHeight, setLineHeight] = useState(Number(settings?.readerLineHeight ?? 1.8));
  const [selectedFont, setSelectedFont] = useState(settings?.readerFontFamily ?? 'Lora');
  const [selectedTheme, setSelectedTheme] = useState(savedTheme);
  const [autoScroll, setAutoScroll] = useState(Boolean(settings?.autoScroll));
  const [scrollProgress, setScrollProgress] = useState(0);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'justify'>('justify');

  const currentTheme = themes.find((t) => t.id === selectedTheme) ?? themes[2];

  const contentAreaRef = useRef<HTMLDivElement>(null);
  const autoScrollInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastHeartbeatRef = useRef(Date.now());
  const progressRef = useRef(0);

  useEffect(() => {
    contentAreaRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo({ top: 0, behavior: 'auto' });
    progressRef.current = 0;
    setScrollProgress(0);
    lastHeartbeatRef.current = Date.now();
  }, [chapter.id]);

  // Hide settings on mobile by default
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setShowSettings(false);
    }
  }, []);

  // Scroll progress tracking
  useEffect(() => {
    const el = contentAreaRef.current;
    if (!el) return;
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const total = scrollHeight - clientHeight;
      const nextProgress = total > 0 ? (scrollTop / total) * 100 : 0;
      progressRef.current = nextProgress;
      setScrollProgress(nextProgress);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sendHeartbeat = () => {
      const now = Date.now();
      const durationSeconds = Math.round((now - lastHeartbeatRef.current) / 1000);
      if (durationSeconds < 3) return;

      lastHeartbeatRef.current = now;
      const formData = new FormData();
      formData.set('durationSeconds', String(durationSeconds));
      formData.set('progressPercent', String(Math.round(progressRef.current)));
      formData.set('scrollPosition', String(contentAreaRef.current?.scrollTop ?? 0));
      void fetch(window.location.pathname, { method: 'POST', body: formData, keepalive: true });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') sendHeartbeat();
    };
    const interval = window.setInterval(sendHeartbeat, 30_000);
    window.addEventListener('pagehide', sendHeartbeat);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      sendHeartbeat();
      window.clearInterval(interval);
      window.removeEventListener('pagehide', sendHeartbeat);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [chapter.id]);

  // Auto-scroll
  useEffect(() => {
    if (autoScrollInterval.current) {
      clearInterval(autoScrollInterval.current);
      autoScrollInterval.current = null;
    }
    if (autoScroll && contentAreaRef.current) {
      autoScrollInterval.current = setInterval(() => {
        contentAreaRef.current?.scrollBy({ top: 1, behavior: 'auto' });
      }, 40);
    }
    return () => {
      if (autoScrollInterval.current) {
        clearInterval(autoScrollInterval.current);
      }
    };
  }, [autoScroll]);

  // Exit focus mode on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusMode]);

  const resetToDefault = () => {
    setFontSize(18);
    setLineHeight(1.8);
    setSelectedFont('Lora');
    setSelectedTheme('night');
    setAutoScroll(false);
    setTextAlign('justify');
  };

  return (
    <div
      className={`${styles.readerPage} ${focusMode ? styles.focusMode : ''}`}
      style={{ backgroundColor: currentTheme.bg, color: currentTheme.text }}
    >
      {/* Exit Focus Mode — floating button, always on top in focus mode */}
      {focusMode && (
        <button
          className={styles.exitFocusBtn}
          onClick={() => setFocusMode(false)}
          aria-label="Exit Focus Mode"
        >
          <IconX size={14} />
          <span>Exit Focus</span>
        </button>
      )}

      {/* Top Bar — hidden in focus mode */}
      <header
        className={styles.topBar}
        style={{
          backgroundColor: `${currentTheme.bg}EE`,
          borderBottom: `1px solid rgba(128,128,128,0.12)`,
        }}
      >
        <Link
          to={`/novel/${novel.slug}/chapters`}
          className={styles.backLink}
          style={{ color: currentTheme.text }}
        >
          <IconChevronLeft size={16} />
          <span>Back to Chapters</span>
        </Link>

        <div className={styles.topCenter}>
          <Link to={`/novel/${novel.slug}`} className={styles.novelDropdownBtn} style={{ color: currentTheme.text }}>
            <span className={styles.novelTitleText} title={novel.title}>
              {novel.title}
            </span>
            <span className={styles.verifiedIcon}>
              <IconCheck size={9} className={styles.checkTick} />
            </span>
            <IconChevronDown size={14} className={styles.dropdownChevron} />
          </Link>
        </div>

        <div className={styles.topActions}>
          <button
            className={styles.topBtn}
            onClick={() => setFocusMode(true)}
            aria-label="Focus Mode"
            style={{ color: currentTheme.text }}
          >
            <IconMaximize size={16} />
            <span>Focus Mode</span>
          </button>
          <button
            className={styles.topIconBtn}
            onClick={() => setBookmarked((value) => !value)}
            style={{ color: currentTheme.text }}
            aria-label="Bookmark"
            aria-pressed={bookmarked}
          >
            <IconBookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            className={styles.topIconBtn}
            onClick={() => setShowSettings((value) => !value)}
            style={{ color: currentTheme.text }}
            aria-label="More"
            aria-expanded={showSettings}
          >
            <IconDots size={18} />
          </button>
          <button
            className={styles.topIconBtn}
            onClick={() => setSelectedTheme(selectedTheme === 'white' ? 'night' : 'white')}
            aria-label="Toggle theme"
            style={{ color: currentTheme.text }}
          >
            {selectedTheme === 'white' ? <IconMoon size={18} /> : <IconSun size={18} />}
          </button>
          <Link
            to="/notifications"
            className={styles.topIconBtn}
            style={{ color: currentTheme.text }}
            aria-label="Notifications"
          >
            <IconBell size={18} />
            {unreadCount > 0 && <span className={styles.notifBadge}>{unreadCount}</span>}
          </Link>
          <Link to="/profile" className={styles.topAvatar}>
            <img src={user.avatar} alt="" className={styles.topAvatarImg} />
            <div className={styles.topAvatarInfo} style={{ color: currentTheme.text }}>
              <span className={styles.topAvatarName}>{user.username}</span>
              <span className={styles.topAvatarRole}>Novice Reader</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Main reading area */}
      <div className={styles.readerShell}>
        <div className={styles.contentArea} ref={contentAreaRef}>
          {/* Prev arrow — only in focus mode */}
          {focusMode && previous && (
            <Link
              to={`/reader/${novel.slug}/${previous.number}`}
              className={styles.navArrow}
              style={{ left: 24, color: currentTheme.text }}
            >
              <IconChevronLeft size={24} />
            </Link>
          )}

          {/* Text content */}
          <div
            key={chapter.id}
            className={styles.content}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: lineHeight,
              fontFamily: fontFamilies[selectedFont] || fontFamilies.Lora,
              textAlign: textAlign,
              maxWidth: `${settings?.readerWidth ?? 760}px`,
            }}
          >
            <span className={styles.chapterLabel} style={{ color: currentTheme.text }}>Chapter {chapterNum}</span>
            <h2 className={styles.chapterTitle} style={{ color: currentTheme.text }}>{chapterTitle}</h2>
            <div
              className={styles.titleDivider}
              style={{ borderColor: 'rgba(124, 77, 255, 0.3)' }}
            />
            {chapter.content
            .replace(/([.!?])\s+([A-Z])/g, '$1\n\n$2')
            .split('\n\n')
            .filter(Boolean)
            .map((paragraph, i) => (
               <p key={i} className={styles.paragraph} style={{ color: currentTheme.text }}>
                 {paragraph}
               </p>
             ))}
          </div>

          {/* Next arrow — only in focus mode */}
          {focusMode && next && (
            <Link
              to={`/reader/${novel.slug}/${next.number}`}
              className={styles.navArrow}
              style={{ right: 24, color: currentTheme.text }}
            >
              <IconChevronRight size={24} />
            </Link>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && !focusMode && (
          <aside
            className={styles.settingsPanel}
            style={{
              backgroundColor: currentTheme.bg,
              borderLeft: `1px solid rgba(128,128,128,0.12)`,
            }}
          >
            <div className={styles.settingsPanelHeader}>
              <span className={styles.settingsPanelTitle} style={{ color: currentTheme.text }}>
                Settings
              </span>
              <button
                className={styles.settingsPanelClose}
                onClick={() => setShowSettings(false)}
                style={{ color: currentTheme.text }}
                aria-label="Close settings"
              >
                <IconX size={16} />
              </button>
            </div>

            <div className={styles.settingsContent}>
              {/* Font */}
              <div className={styles.settingSection}>
                <span className={styles.settingLabel} style={{ color: currentTheme.text }}>Font</span>
                <div className={styles.fontRow}>
                  <div className={styles.selectWrapper}>
                    <select
                      value={selectedFont}
                      onChange={(e) => setSelectedFont(e.target.value)}
                      className={styles.fontSelect}
                      style={{
                        backgroundColor: 'rgba(128,128,128,0.08)',
                        color: currentTheme.text,
                        borderColor: 'rgba(128,128,128,0.2)',
                      }}
                      aria-label="Font family"
                    >
                      {fonts.map((f) => <option key={f}>{f}</option>)}
                    </select>
                    <IconChevronDown
                      size={14}
                      className={styles.selectChevron}
                      style={{ color: currentTheme.text }}
                    />
                  </div>
                  <div className={styles.fontSizeControls}>
                    <button
                      className={styles.fontSizeBtn}
                      onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                      style={{
                        color: currentTheme.text,
                        backgroundColor: 'rgba(128,128,128,0.08)',
                        borderColor: 'rgba(128,128,128,0.2)',
                      }}
                    >
                      −
                    </button>
                    <span className={styles.fontSizeValue} style={{ color: currentTheme.text }}>
                      {fontSize}px
                    </span>
                    <button
                      className={styles.fontSizeBtn}
                      onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                      style={{
                        color: currentTheme.text,
                        backgroundColor: 'rgba(128,128,128,0.08)',
                        borderColor: 'rgba(128,128,128,0.2)',
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Text Align */}
              <div className={styles.settingSection}>
                <span className={styles.settingLabel} style={{ color: currentTheme.text }}>Line Spacing</span>
                <div className={styles.rangeRow}>
                  <input
                    type="range"
                    min="1.3"
                    max="2.4"
                    step="0.1"
                    value={lineHeight}
                    onChange={(e) => setLineHeight(Number(e.target.value))}
                    className={styles.rangeInput}
                    aria-label="Line height"
                  />
                  <span className={styles.rangeValue} style={{ color: currentTheme.text }}>
                    {lineHeight.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Text Align */}
              <div className={styles.settingSection}>
                <span className={styles.settingLabel} style={{ color: currentTheme.text }}>Text Align</span>
                <div className={styles.blocksRow}>
                  {(['left', 'center', 'justify'] as const).map((a) => {
                    const Icons = {
                      left: IconAlignLeft,
                      center: IconAlignCenter,
                      justify: IconAlignJustified,
                    };
                    const Icon = Icons[a];
                    return (
                      <button
                        key={a}
                        className={`${styles.blockBtn} ${textAlign === a ? styles.blockBtnActive : ''}`}
                        onClick={() => setTextAlign(a)}
                        style={{ color: textAlign === a ? 'white' : currentTheme.text }}
                        aria-label={`Text align ${a}`}
                      >
                        <Icon size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme */}
              <div className={styles.settingSection}>
                <span className={styles.settingLabel} style={{ color: currentTheme.text }}>Theme</span>
                <div className={styles.themesRow}>
                  {themes.map((t) => (
                    <button
                      key={t.id}
                      className={`${styles.themeCircle} ${selectedTheme === t.id ? styles.themeCircleActive : ''}`}
                      onClick={() => setSelectedTheme(t.id)}
                      style={{ backgroundColor: t.bg, color: t.text }}
                    >
                      Aa
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Scroll */}
              <div className={styles.settingSection}>
                <div className={styles.toggleRow}>
                  <span className={styles.toggleLabel} style={{ color: currentTheme.text }}>Auto Scroll</span>
                  <button
                    className={`${styles.toggleSwitch} ${autoScroll ? styles.toggleSwitchOn : ''}`}
                    onClick={() => setAutoScroll((v) => !v)}
                    role="switch"
                    aria-checked={autoScroll}
                    aria-label="Auto Scroll"
                  >
                    <span className={styles.toggleThumb} />
                  </button>
                </div>
              </div>

              {/* Reset */}
              <button
                className={styles.resetBtn}
                onClick={resetToDefault}
                style={{ color: currentTheme.text, borderColor: 'rgba(128,128,128,0.25)' }}
              >
                Reset to Default
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom bar — hidden in focus mode, contains progress bar at top */}
      <footer
        className={styles.bottomBar}
        style={{
          backgroundColor: `${currentTheme.bg}EE`,
          borderTop: `1px solid rgba(128,128,128,0.12)`,
        }}
      >
        {/* Progress bar — integrated at top of footer */}
        {!focusMode && (
          <div className={styles.progressLinearBar}>
            <div className={styles.progressLinearFill} style={{ width: `${scrollProgress}%` }} />
          </div>
        )}
        {previous ? (
          <Link
            to={`/reader/${novel.slug}/${previous.number}`}
            className={styles.navBtn}
            style={{ color: currentTheme.text }}
          >
            <IconChevronLeft size={16} /> Previous Chapter
          </Link>
        ) : (
          <span className={styles.navBtnDisabled}>Previous Chapter</span>
        )}

        <div className={styles.bottomControls}>
          <Link
            to={`/novel/${novel.slug}/chapters`}
            className={styles.bottomIconBtn}
            style={{ color: currentTheme.text }}
          >
            <IconList size={18} />
          </Link>
          <button
            className={styles.bottomIconBtn}
            onClick={() => setShowSettings(!showSettings)}
            style={{
              color: showSettings ? 'white' : currentTheme.text,
              backgroundColor: showSettings ? 'var(--color-primary)' : 'rgba(128,128,128,0.08)',
            }}
            aria-label="Settings"
          >
            <IconSettings size={18} />
          </button>
          {/*
          <button className={styles.chatBtn} style={{ color: currentTheme.text }}>
            <IconMessage size={18} />
            <span className={styles.chatBadge}>156</span>
          </button>
          */}
        </div>

        {next ? (
          <Link
            to={`/reader/${novel.slug}/${next.number}`}
            className={styles.navBtn}
            style={{ color: currentTheme.text }}
          >
            Next Chapter <IconChevronRight size={16} />
          </Link>
        ) : (
          <span className={styles.navBtnDisabled}>Next Chapter</span>
        )}
      </footer>
    </div>
  );
}
