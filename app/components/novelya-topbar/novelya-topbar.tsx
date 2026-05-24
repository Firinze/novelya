import { Link, useLocation, useNavigate } from 'react-router';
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
