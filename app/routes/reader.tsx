import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router';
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
import { novels } from '~/data/novels';
import { currentUser } from '~/data/user';
import styles from './reader.module.css';

export function meta() {
  return [{ title: 'Chapter 186 — The True Heir — Reader' }];
}

const SAMPLE_TEXT = `The wind howled across the barren plains of Eldoria, carrying with it the scent of ash and ruin.

Kael stood atop the shattered remains of the once-mighty Valtor Keep, his cloak tattered, his body bruised, but his eyes—cold and unwavering.

Below him lay the bodies of the Black Sovereign's elite, their armor cracked, their weapons broken. The battle had been fierce, a clash of darkness against darkness, but in the end—there could only be one.

"So... it ends here."

The Black Sovereign, Zarek, lay kneeling before him, blood trickling from the corner of his mouth. His once-proud eyes, now filled with both hatred and... something else.

"You... are not the chosen one." Zarek spat, a weak laugh escaping his lips.

Kael stepped forward, his presence pressing down like a mountain.

"No." Kael's voice was calm, yet absolute. "I am not the chosen one."

He raised his hand, violet energy crackling at his fingertips, the power of the Void answering his call as it always had—silently, obediently, inevitably.

"I am something far worse."

Zarek's eyes widened. For the first time in his long, dark existence, he felt fear. True, genuine, soul-crushing fear.

The light of the Void consumed everything.

Silence fell over the ruins of Valtor Keep. The wind, which had howled ceaselessly since the battle began, now stilled—as if the world itself was holding its breath.

Kael lowered his hand. The violet light faded from his eyes, returning them to their usual dark, unreadable gaze.

He turned away from what remained of Zarek and looked out over the burning plains below. Somewhere in the distance, the last remnants of the Black Sovereign's army were fleeing, scattering to the four winds like ash.

It was over. After three years, seventeen battles, and more losses than he cared to count—it was finally over.

He should have felt something. Relief. Joy. Victory.

He felt nothing.

"My lord."

He turned. Sira, his second-in-command, stood at the edge of the ruined parapet. Her silver armor was scorched and dented, her dark hair loose from its braid, but her eyes were steady. They were always steady.

"The men are asking," she said carefully, "what we do now."

Kael was quiet for a long moment.

"We go home," he said at last.

Sira blinked. It was, perhaps, the most human thing he had said in months.

"And after that?" she asked.

He turned back to look at the smoldering horizon.

"After that," he murmured, "I suppose we figure out what comes next."`;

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
};

export default function ReaderPage() {
  const { id, chapter } = useParams();
  const novel = novels.find((n) => n.id === id) ?? novels[0];
  const chapterNum = parseInt(chapter ?? '186', 10);

  const [focusMode, setFocusMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight] = useState(1.8);
  const [selectedFont, setSelectedFont] = useState('Lora');
  const [selectedTheme, setSelectedTheme] = useState('night');
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'justify'>('justify');

  const currentTheme = themes.find((t) => t.id === selectedTheme) ?? themes[2];

  const contentAreaRef = useRef<HTMLDivElement>(null);
  const autoScrollInterval = useRef<ReturnType<typeof setInterval> | null>(null);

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
      setScrollProgress(total > 0 ? (scrollTop / total) * 100 : 0);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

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
          to={`/novel/${novel.id}/chapters`}
          className={styles.backLink}
          style={{ color: currentTheme.text }}
        >
          <IconChevronLeft size={16} />
          <span>Back to Chapters</span>
        </Link>

        <div className={styles.topCenter}>
          <button className={styles.novelDropdownBtn} style={{ color: currentTheme.text }}>
            <span className={styles.novelTitleText} title={novel.title}>
              {novel.title}
            </span>
            <span className={styles.verifiedIcon}>
              <IconCheck size={9} className={styles.checkTick} />
            </span>
            <IconChevronDown size={14} className={styles.dropdownChevron} />
          </button>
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
          <button className={styles.topIconBtn} style={{ color: currentTheme.text }} aria-label="Bookmark">
            <IconBookmark size={18} />
          </button>
          <button className={styles.topIconBtn} style={{ color: currentTheme.text }} aria-label="More">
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
            <span className={styles.notifBadge}>3</span>
          </Link>
          <Link to="/profile" className={styles.topAvatar}>
            <img src={currentUser.avatar} alt="" className={styles.topAvatarImg} />
            <div className={styles.topAvatarInfo} style={{ color: currentTheme.text }}>
              <span className={styles.topAvatarName}>{currentUser.username}</span>
              <span className={styles.topAvatarRole}>Novice Reader</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Main reading area */}
      <div className={styles.readerShell}>
        <div className={styles.contentArea} ref={contentAreaRef}>
          {/* Prev arrow — only in focus mode */}
          {focusMode && chapterNum > 1 && (
            <Link
              to={`/reader/${novel.id}/${chapterNum - 1}`}
              className={styles.navArrow}
              style={{ left: 24, color: currentTheme.text }}
            >
              <IconChevronLeft size={24} />
            </Link>
          )}

          {/* Text content */}
          <div
            className={styles.content}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: lineHeight,
              fontFamily: fontFamilies[selectedFont] || fontFamilies.Lora,
              textAlign: textAlign,
            }}
          >
            <span className={styles.chapterLabel}>Chapter {chapterNum}</span>
            <h2 className={styles.chapterTitle}>The True Heir</h2>
            <div
              className={styles.titleDivider}
              style={{ borderColor: 'rgba(124, 77, 255, 0.3)' }}
            />
            {SAMPLE_TEXT.split('\n\n').map((paragraph, i) => (
              <p key={i} className={styles.paragraph} style={{ color: currentTheme.text }}>
                {paragraph}
              </p>
            ))}
          </div>

          {/* Next arrow — only in focus mode */}
          {focusMode && (
            <Link
              to={`/reader/${novel.id}/${chapterNum + 1}`}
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
        {chapterNum > 1 ? (
          <Link
            to={`/reader/${novel.id}/${chapterNum - 1}`}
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
            to={`/novel/${novel.id}/chapters`}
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

        <Link
          to={`/reader/${novel.id}/${chapterNum + 1}`}
          className={styles.navBtn}
          style={{ color: currentTheme.text }}
        >
          Next Chapter <IconChevronRight size={16} />
        </Link>
      </footer>
    </div>
  );
}
