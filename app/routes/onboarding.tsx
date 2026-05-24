import { useState } from 'react';
import { Link } from 'react-router';
import { IconCheck, IconChevronRight, IconSparkles, IconBook } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { requireCurrentUser } from '~/models/novelya.server';
import styles from './onboarding.module.css';

export function meta() {
  return [{ title: 'Welcome to Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  await requireCurrentUser(request);
  return null;
}

const genres = ['Action', 'Fantasy', 'Romance', 'Sci-Fi', 'Cultivation', 'Adventure', 'Mystery', 'System', 'Reincarnation', 'Horror', 'Harem', 'Slice of Life'];

const appThemes = [
  { id: 'dark', label: 'Dark', desc: 'Premium night experience', icon: '●' },
  { id: 'light', label: 'Light', desc: 'Clean and bright', icon: '○' },
  { id: 'system', label: 'System', desc: 'Follow device', icon: '◑' },
];

const readerThemes = [
  { id: 'night', label: 'Night', bg: '#0B1020', text: '#E8E8F0' },
  { id: 'day', label: 'Day', bg: '#FFFFFF', text: '#111827' },
  { id: 'sepia', label: 'Sepia', bg: '#F5E6C8', text: '#3D2B1A' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState('dark');
  const [readerTheme, setReaderTheme] = useState('night');
  const { setColorScheme } = useColorScheme();

  const steps = ['Choose Your Genres', 'Choose Your Theme', 'Reader Style', 'All Set!'];

  const toggleGenre = (genre: string) =>
    setSelectedGenres((prev) => prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]);

  const handleNext = () => {
    if (step === 1) setColorScheme(selectedTheme as 'light' | 'dark' | 'system');
    setStep(step + 1);
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <IconBook size={28} className={styles.logoIcon} />
          <span className={styles.logoText}>Novelya</span>
        </div>

        {/* Progress */}
        <div className={styles.progress}>
          {steps.map((_, i) => (
            <div key={i} className={`${styles.progressStep} ${i <= step ? styles.progressStepActive : ''}`}>
              {i < step ? <IconCheck size={12} /> : <span>{i + 1}</span>}
            </div>
          ))}
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${(step / (steps.length - 1)) * 100}%` }} />
          </div>
        </div>

        <p className={styles.stepLabel}>Step {step + 1} of {steps.length}</p>
        <h1 className={styles.stepTitle}>{steps[step]}</h1>

        {/* Step 0: Genres */}
        {step === 0 && (
          <div className={styles.genresGrid}>
            {genres.map((genre) => (
              <button
                key={genre}
                className={`${styles.genreChip} ${selectedGenres.includes(genre) ? styles.genreChipActive : ''}`}
                onClick={() => toggleGenre(genre)}
              >
                {selectedGenres.includes(genre) && <IconCheck size={13} />}
                {genre}
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Theme */}
        {step === 1 && (
          <div className={styles.themeGrid}>
            {appThemes.map((t) => (
              <button
                key={t.id}
                className={`${styles.themeCard} ${selectedTheme === t.id ? styles.themeCardActive : ''}`}
                onClick={() => setSelectedTheme(t.id)}
              >
                {selectedTheme === t.id && <IconCheck size={16} className={styles.themeCheck} />}
                <span className={styles.themeIcon}>{t.icon}</span>
                <p className={styles.themeLabel}>{t.label}</p>
                <p className={styles.themeDesc}>{t.desc}</p>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Reader Theme */}
        {step === 2 && (
          <div className={styles.readerGrid}>
            {readerThemes.map((t) => (
              <button
                key={t.id}
                className={`${styles.readerCard} ${readerTheme === t.id ? styles.readerCardActive : ''}`}
                onClick={() => setReaderTheme(t.id)}
                style={{ background: t.bg, color: t.text }}
              >
                {readerTheme === t.id && <IconCheck size={16} className={styles.themeCheck} style={{ color: 'var(--color-primary)' }} />}
                <p className={styles.readerPreview} style={{ fontFamily: 'Merriweather, serif', color: t.text, fontSize: '13px' }}>
                  The dungeon was darker than anything Jinwoo had ever seen...
                </p>
                <p className={styles.readerLabel} style={{ color: t.text }}>{t.label}</p>
              </button>
            ))}
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div className={styles.doneStep}>
            <div className={styles.doneIcon}>
              <IconSparkles size={36} />
            </div>
            <p className={styles.doneText}>
              You're all set! Your preferences have been saved.
              Time to discover amazing novels and start your reading journey.
            </p>
            <div className={styles.doneStats}>
              <div className={styles.doneStat}>
                <IconBook size={20} className={styles.doneStatIcon} />
                <p>10K+ novels awaiting</p>
              </div>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          {step < steps.length - 1 ? (
            <button
              className={styles.nextBtn}
              onClick={handleNext}
              disabled={step === 0 && selectedGenres.length === 0}
            >
              Continue <IconChevronRight size={18} />
            </button>
          ) : (
            <Link to="/home" className={styles.nextBtn}>
              Start Reading <IconChevronRight size={18} />
            </Link>
          )}
          {step < steps.length - 1 && (
            <button className={styles.skipBtn} onClick={() => setStep(steps.length - 1)}>
              Skip all
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
