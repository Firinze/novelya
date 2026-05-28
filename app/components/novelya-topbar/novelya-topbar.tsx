import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useFetcher } from 'react-router';
import {
  IconSearch,
  IconBell,
  IconSun,
  IconMoon,
  IconCommand,
} from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { categoryNav, discoveryNav, libraryNav, mainNav, settingsNav } from '~/data/navigation';
import type { PublicUser } from '~/models/novelya.server';
import styles from './novelya-topbar.module.css';

interface TopbarProps {
  title?: string;
  breadcrumb?: { label: string; href?: string }[];
  user: PublicUser;
  unreadCount: number;
}

function toTitleCase(value: string) {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getRouteMeta(pathname: string) {
  const appRoutes = [...mainNav, ...discoveryNav, ...settingsNav];
  const exactRoute = appRoutes.find((item) => item.to === pathname);

  if (exactRoute) {
    return {
      title: exactRoute.label,
      breadcrumb: exactRoute.to === '/home'
        ? [{ label: 'Home' }]
        : [{ label: 'Home', href: '/home' }, { label: exactRoute.label }],
    };
  }

  const libraryTab = libraryNav.find((item) => item.to === pathname);
  if (libraryTab) {
    return {
      title: `Library: ${libraryTab.label}`,
      breadcrumb: [{ label: 'Home', href: '/home' }, { label: 'Library', href: '/library' }, { label: libraryTab.label }],
    };
  }

  if (pathname.startsWith('/category/')) {
    const slug = pathname.split('/').filter(Boolean)[1] ?? '';
    const category = categoryNav.find((item) => item.to === pathname)?.label ?? toTitleCase(slug);
    return {
      title: category,
      breadcrumb: [{ label: 'Home', href: '/home' }, { label: 'Explore', href: '/explore' }, { label: category }],
    };
  }

  if (pathname.startsWith('/novel/')) {
    const [, , id, child] = pathname.split('/');
    const label = 'Novel';
    return {
      title: child === 'chapters' ? `${label}: Chapters` : label,
      breadcrumb: [
        { label: 'Home', href: '/home' },
        { label: 'Explore', href: '/explore' },
        child === 'chapters' ? { label, href: `/novel/${id}` } : { label },
        ...(child === 'chapters' ? [{ label: 'Chapters' }] : []),
      ],
    };
  }

  if (pathname === '/search') {
    return {
      title: 'Search Results',
      breadcrumb: [{ label: 'Home', href: '/home' }, { label: 'Explore', href: '/explore' }, { label: 'Search' }],
    };
  }

  return {
    title: 'Novelya',
    breadcrumb: [{ label: 'Home', href: '/home' }],
  };
}

export function NovelyaTopbar({ title, breadcrumb, user, unreadCount }: TopbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { resolvedScheme, setColorScheme } = useColorScheme();
  const routeMeta = getRouteMeta(location.pathname);
  const resolvedTitle = title ?? routeMeta.title;
  const resolvedBreadcrumb = breadcrumb ?? routeMeta.breadcrumb;

  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const fetcher = useFetcher<{ novels: any[] }>();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Charger les suggestions au fur et à mesure de la saisie
  useEffect(() => {
    if (searchQuery.trim().length >= 1) {
      fetcher.load(`/explore?suggest=true&q=${encodeURIComponent(searchQuery)}`);
    }
  }, [searchQuery]);

  // Fermer le menu si clic en dehors
  useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  const toggleTheme = () => {
    setColorScheme(resolvedScheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <Link to="/home" className={styles.mobileLogo} aria-label="Novelya home">
          <img src="/logo_sombre.png" alt="" className={styles.mobileLogoImg} />
        </Link>
        <div className={styles.titleStack}>
          <span className={styles.pageTitle}>{resolvedTitle}</span>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            {resolvedBreadcrumb.map((crumb, i) => (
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
        </div>
      </div>

      <div className={styles.center} ref={dropdownRef}>
        <div className={styles.searchContainer}>
          <div className={styles.searchBox}>
            <IconSearch size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search novels, genres, tags..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowDropdown(false);
                  navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
                }
              }}
              className={styles.searchInput}
            />
            <span className={styles.searchShortcut}>
              <IconCommand size={12} />
              K
            </span>
          </div>

          {showDropdown && searchQuery && (
            <div className={styles.searchDropdown}>
              {fetcher.data?.novels && fetcher.data.novels.length > 0 ? (
                fetcher.data.novels.slice(0, 5).map((n: any) => (
                  <Link
                    key={n.id}
                    to={`/novel/${n.slug}`}
                    className={styles.dropdownItem}
                    onClick={() => setShowDropdown(false)}
                  >
                    {n.cover && <img src={n.cover} alt="" className={styles.dropdownCover} />}
                    <div className={styles.dropdownInfo}>
                      <span className={styles.dropdownTitle}>{n.title}</span>
                      <span className={styles.dropdownMeta}>{n.genre} · ★ {n.rating}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className={styles.dropdownEmpty}>No novels found</div>
              )}
              <Link
                to={`/explore?q=${encodeURIComponent(searchQuery)}`}
                className={styles.dropdownViewAll}
                onClick={() => setShowDropdown(false)}
              >
                View all results for "{searchQuery}"
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className={styles.right}>
        <button className={styles.iconBtn} onClick={toggleTheme} aria-label="Toggle theme">
          {resolvedScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
        </button>
        <Link to="/notifications" className={styles.iconBtn} aria-label="Notifications">
          <IconBell size={18} />
          {unreadCount > 0 && <span className={styles.notifBadge}>{unreadCount}</span>}
        </Link>
        <Link to="/profile" className={styles.avatar} aria-label="Profile">
          <img src={user.avatar} alt={user.displayName} className={styles.avatarImg} />
          <div className={styles.avatarInfo}>
            <span className={styles.avatarName}>{user.username}</span>
            <span className={styles.avatarRole}>Novice Reader</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
