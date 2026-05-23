import { Link } from 'react-router';
import {
  IconBook,
  IconBookmark,
  IconBolt,
  IconUsers,
  IconBrandGooglePlay,
  IconBrandApple,
  IconWorld,
  IconCloud,
  IconWifi,
  IconDeviceMobile,
  IconMoon,
  IconSun,
  IconChevronRight,
  IconArrowRight,
  IconStar,
  IconSearch,
  IconBrandTwitter,
  IconBrandDiscord,
  IconBrandInstagram,
  IconBrandTiktok,
  IconDotsVertical,
  IconSparkles,
  IconFlame,
} from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { novels } from '~/data/novels';
import styles from './landing.module.css';

export function meta() {
  return [{ title: 'Novelya — Read Without Limits. Imagine Beyond.' }];
}

const features = [
  {
    icon: IconBook,
    title: 'Immersive Reading',
    desc: 'Enjoy a clean, distraction-free experience with customizable reading settings.',
  },
  {
    icon: IconBookmark,
    title: 'Your Library, Your Way',
    desc: 'Organize your novels, track progress, and never lose your place again.',
  },
  {
    icon: IconBolt,
    title: 'Instant Updates',
    desc: 'Get notified instantly about new chapters and never miss an update.',
  },
  {
    icon: IconUsers,
    title: 'Community First',
    desc: 'Connect with readers, share recommendations, and discuss your favorite stories.',
  },
];

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Explore', href: '/explore' },
  { label: 'Library', href: '/library' },
  { label: 'Features', href: '/#features' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'About', href: '/#about' },
];

const stats = [
  { icon: IconBook, value: '10K+', label: 'Novels' },
  { icon: IconUsers, value: '2M+', label: 'Readers' },
  { icon: IconBookmark, value: '50K+', label: 'Chapters' },
  { icon: IconStar, value: '100+', label: 'Genres' },
];

const footerLinks = {
  Explore: ['All Novels', 'Top Rankings', 'Latest Updates', 'Genres', 'Search'],
  Library: ['Reading', 'Completed', 'Favorites', 'Planned', 'History'],
  Support: ['Help Center', 'Contact Us', 'Terms of Service', 'Privacy Policy', 'Guidelines'],
  About: ['About Novelya', 'Our Mission', 'Careers', 'News & Blog'],
};

export default function LandingPage() {
  const { resolvedScheme, setColorScheme } = useColorScheme();
  const isDark = resolvedScheme === 'dark';
  const trendingNovels = novels.slice(0, 6);

  return (
    <div className={styles.page}>
      {/* Navbar */}
      <header className={styles.navbar}>
        <div className={styles.navInner}>
          <Link to="/" className={styles.navLogoLink}>
            <img
              src={isDark ? '/logo_sombre.png' : '/logo_jour.png'}
              alt="Novelya"
              className={styles.navLogo}
            />
          </Link>
          <nav className={styles.navLinks}>
            {navLinks.map((l) => (
              <Link key={l.label} to={l.href} className={styles.navLink}>{l.label}</Link>
            ))}
          </nav>
          <div className={styles.navActions}>
            <button
              className={styles.themeBtn}
              onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
            </button>
            <Link to="/login" className={styles.navLogin}>Log in</Link>
            <Link to="/register" className={styles.navSignup}>Sign up</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBgImg} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroLeft}>
          <h1 className={styles.heroTitle}>
            Read Without<br />Limits.
          </h1>
          <h2 className={styles.heroAccent}>
            Imagine Beyond.<span className={styles.sparkleWrap}><IconSparkles className={styles.sparkleIcon} size={24} /></span>
          </h2>
          <p className={styles.heroSub}>
            Novelya is your premium destination for immersive webnovels and stories.
            Discover new worlds, follow your favorites, and never lose your place.
          </p>
          <div className={styles.heroCtas}>
            <Link to="/register" className={styles.ctaPrimary}>
              <IconBook size={18} />
              Start Reading
            </Link>
            <Link to="/explore" className={styles.ctaSecondary}>
              Explore Novels
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className={styles.statsBar}>
        <div className={styles.statsInner}>
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className={styles.statItem}>
              <Icon size={20} className={styles.statIcon} />
              <span className={styles.statValue}>{value}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Trending This Week */}
      <section className={styles.trendingSection}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeadLeft}>
              <IconFlame size={20} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Trending This Week</h2>
            </div>
            <Link to="/trending" className={styles.viewAll}>
              View all <IconChevronRight size={14} />
            </Link>
          </div>
          <div className={styles.trendingWrapper}>
            <div className={styles.trendingGrid}>
              {trendingNovels.map((n, idx) => (
                <Link to={`/novel/${n.id}`} key={n.id} className={styles.trendingCard}>
                  <div className={styles.trendingImgWrap}>
                    <img src={n.cover} alt={n.title} className={styles.trendingCover} />
                    <div className={styles.trendingRankBadge}>{idx + 1}</div>
                    <button
                      className={styles.cardMenuBtn}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      aria-label="More actions"
                    >
                      <IconDotsVertical size={16} />
                    </button>
                    <div className={styles.trendingOverlay}>
                      <span className={styles.trendingGenre}>{n.genre}</span>
                    </div>
                  </div>
                  <p className={styles.trendingTitle}>{n.title}</p>
                  <div className={styles.trendingMeta}>
                    <span className={styles.trendingCh}>Ch. {n.chapters}</span>
                    <span className={styles.trendingRating}>
                      <IconStar size={11} fill="currentColor" />
                      {n.rating}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <button className={styles.slideNextBtn} aria-label="Next">
              <IconChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* Why Novelya */}
      <section className={styles.whySection} id="features">
        <div className={styles.sectionInner}>
          <p className={styles.whyEyebrow}>WHY NOVELYA?</p>
          <h2 className={styles.whyTitle}>Designed for Readers. Built for Stories.</h2>
          <div className={styles.whyDivider}>
            <div className={styles.whyLine} />
            <div className={styles.whyDividerGem} />
            <div className={styles.whyLine} />
          </div>
          <div className={styles.featuresGrid}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  <Icon size={28} />
                </div>
                <h3 className={styles.featureTitle}>{title}</h3>
                <p className={styles.featureDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cross Platform */}
      <section className={styles.crossPlatform}>
        <div className={styles.cpInner}>
          <div className={styles.cpVisual}>
            <img src="/devices-mockup.png" alt="Cross-Platform Mockup" className={styles.cpMockupImg} />
          </div>
          <div className={styles.cpContent}>
            <p className={styles.cpEyebrow}>READ ANYWHERE</p>
            <h2 className={styles.cpTitle}>Cross-Platform. Always With You.</h2>
            <p className={styles.cpDesc}>
              Read on any device, anytime, anywhere.<br />
              Seamless sync between web and mobile.
            </p>
            <div className={styles.cpStores}>
              <a href="#" className={styles.storeBtn}>
                <IconBrandGooglePlay size={20} />
                Get it on Google Play
              </a>
              <a href="#" className={styles.storeBtn}>
                <IconBrandApple size={20} />
                Download on the App Store
              </a>
              <a href="#" className={styles.storeBtn}>
                <IconWorld size={20} />
                Read on Web
              </a>
            </div>
            <div className={styles.cpFeatures}>
              <div className={styles.cpFeature}><IconCloud size={16} /> Cloud Sync</div>
              <div className={styles.cpFeature}><IconWifi size={16} /> Offline Reading</div>
              <div className={styles.cpFeature}><IconDeviceMobile size={16} /> PWA Support</div>
              <div className={styles.cpFeature}>{isDark ? <IconMoon size={16} /> : <IconSun size={16} />} Dark & Light Mode</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaBannerInner}>
          <div className={styles.ctaBannerLeft}>
            <div className={styles.ctaBannerIconWrap}>
              <IconSparkles size={24} />
            </div>
            <div>
              <h2 className={styles.ctaBannerTitle}>Ready to Begin Your Journey?</h2>
              <p className={styles.ctaBannerSub}>Join millions of readers and explore endless stories.</p>
            </div>
          </div>
          <Link to="/register" className={styles.ctaBannerBtn}>
            Start Reading Now <IconArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <img src={isDark ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.footerLogo} />
            <p className={styles.footerBrandDesc}>
              Your premium destination for webnovels and immersive stories.
            </p>
            <div className={styles.footerSocials}>
              <a href="#" className={styles.footerSocial} aria-label="Twitter"><IconBrandTwitter size={18} /></a>
              <a href="#" className={styles.footerSocial} aria-label="Discord"><IconBrandDiscord size={18} /></a>
              <a href="#" className={styles.footerSocial} aria-label="Instagram"><IconBrandInstagram size={18} /></a>
              <a href="#" className={styles.footerSocial} aria-label="TikTok"><IconBrandTiktok size={18} /></a>
            </div>
          </div>
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section} className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>{section}</h4>
              <ul className={styles.footerLinks}>
                {links.map((l) => (
                  <li key={l}><a href="#" className={styles.footerLink}>{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
          <div className={styles.footerNewsletter}>
            <h4 className={styles.footerColTitle}>Stay in the loop</h4>
            <p className={styles.footerNewsletterDesc}>Get the latest updates and exclusive content.</p>
            <div className={styles.newsletterForm}>
              <input
                type="email"
                placeholder="Enter your email"
                className={styles.newsletterInput}
                aria-label="Email for newsletter"
              />
              <button className={styles.newsletterBtn}>Subscribe</button>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2025 Novelya. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
