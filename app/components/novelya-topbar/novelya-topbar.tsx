import { Link, useNavigate } from 'react-router';
import {
  IconSearch,
  IconBell,
  IconSun,
  IconMoon,
  IconCommand,
} from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { currentUser } from '~/data/user';
import styles from './novelya-topbar.module.css';

interface TopbarProps {
  title?: string;
  breadcrumb?: { label: string; href?: string }[];
}

export function NovelyaTopbar({ title, breadcrumb }: TopbarProps) {
  const navigate = useNavigate();
  const { resolvedScheme, setColorScheme } = useColorScheme();

  const toggleTheme = () => {
    setColorScheme(resolvedScheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        {breadcrumb && (
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            {breadcrumb.map((crumb, i) => (
              <span key={i} className={styles.breadcrumbItem}>
                {i > 0 && <span className={styles.breadcrumbSep}>/</span>}
                {crumb.href ? (
                  <Link to={crumb.href} className={styles.breadcrumbLink}>{crumb.label}</Link>
                ) : (
                  <span className={styles.breadcrumbCurrent}>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
      </div>

      <div className={styles.center}>
        <button className={styles.searchBar} onClick={() => navigate('/explore')} aria-label="Search novels">
          <IconSearch size={16} className={styles.searchIcon} />
          <span className={styles.searchPlaceholder}>Search novels, authors, genres...</span>
          <span className={styles.searchShortcut}>
            <IconCommand size={12} />
            K
          </span>
        </button>
      </div>

      <div className={styles.right}>
        <button className={styles.iconBtn} onClick={toggleTheme} aria-label="Toggle theme">
          {resolvedScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
        </button>
        <Link to="/notifications" className={styles.iconBtn} aria-label="Notifications">
          <IconBell size={18} />
          <span className={styles.notifBadge}>3</span>
        </Link>
        <Link to="/profile" className={styles.avatar} aria-label="Profile">
          <img src={currentUser.avatar} alt={currentUser.displayName} className={styles.avatarImg} />
          <div className={styles.avatarInfo}>
            <span className={styles.avatarName}>{currentUser.username}</span>
            <span className={styles.avatarRole}>Novice Reader</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
