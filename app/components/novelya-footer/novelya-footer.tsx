import { Link } from 'react-router';
import { categoryNav, discoveryNav, settingsNav } from '~/data/navigation';
import styles from './novelya-footer.module.css';

const footerGroups = [
  { title: 'Discover', items: discoveryNav },
  { title: 'Categories', items: categoryNav.slice(0, 6) },
  { title: 'Account', items: settingsNav },
];

export function NovelyaFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <Link to="/home" className={styles.logoLink} aria-label="Novelya home">
          <img src="/logo_sombre.png" alt="Novelya" className={styles.logo} />
        </Link>
        <p className={styles.tagline}>Read, track, and discover your next favorite novel.</p>
      </div>

      <nav className={styles.links} aria-label="Footer navigation">
        {footerGroups.map((group) => (
          <div key={group.title} className={styles.group}>
            <p className={styles.groupTitle}>{group.title}</p>
            {group.items.map(({ to, label }) => (
              <Link key={to} to={to} className={styles.link}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </footer>
  );
}
