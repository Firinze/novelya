import { useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import {
  IconCheck,
  IconEdit,
  IconStar,
  IconBook,
  IconClock,
  IconMessage,
  IconUsers,
  IconChevronRight,
  IconBrandDiscord,
  IconBrandTwitter,
  IconPlus,
} from '@tabler/icons-react';
import styles from './profile.module.css';
import { getProfileData, updateProfile } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Profile — Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  return getProfileData(request);
}

export async function action({ request }: { request: Request }) {
  await updateProfile(await request.formData(), request);
  return redirect('/profile');
}

export default function ProfilePage() {
  const data = useLoaderData<typeof loader>();
  const [activeTab, setActiveTab] = useState<'Overview' | 'Lists' | 'Reviews' | 'Comments' | 'Bookmarks' | 'Activity'>('Overview');
  const [editingProfile, setEditingProfile] = useState(false);
  const [avatarEdited, setAvatarEdited] = useState(false);
  const [connectedSocials, setConnectedSocials] = useState<Set<string>>(new Set(['discord']));
  const [customLinks, setCustomLinks] = useState<string[]>([]);

  const stats = [
    { label: 'Novels Read', value: String(data.stats.totalNovels), sub: 'Across all shelves', icon: IconBook, color: '#7C4DFF' },
    { label: 'Chapters Read', value: String(data.stats.chaptersRead), sub: 'Total chapters', icon: IconBook, color: '#4DA3FF' },
    { label: 'Reading Time', value: data.stats.readTimeLabel, sub: 'Total time spent', icon: IconClock, color: '#32D583' },
    { label: 'Reviews', value: String(data.stats.reviews), sub: 'Public reviews', icon: IconMessage, color: '#FFB547' },
    { label: 'Followers', value: String(data.stats.followers), sub: 'People following', icon: IconUsers, color: '#FF5D73' },
    { label: 'Following', value: String(data.stats.following), sub: 'Following', icon: IconUsers, color: '#9B6BFF' },
  ];

  const currentlyReading = data.currentlyReading;
  const recentlyCompleted = data.recentlyCompleted;
  const favoriteGenres = data.favoriteGenres;

  const aboutMe = [
    { label: 'Member since', value: data.user.joinDate },
    { label: 'Username', value: `@${data.user.username}` },
    { label: 'Language', value: data.settings?.readerFontFamily ?? 'Merriweather' },
    { label: 'Reading on', value: 'Web' },
  ];

  const readingPreferences = [
    { label: 'Reading Mode', value: data.settings?.defaultReadingMode ?? 'scroll' },
    { label: 'Theme', value: data.settings?.theme ?? 'system' },
    { label: 'Text Size', value: `${data.settings?.readerFontSize ?? 20}px` },
    { label: 'Auto Scroll', value: data.settings?.autoScroll ? 'On' : 'Off' },
    { label: 'Highlight Quotes', value: data.settings?.highlightQuotes ? 'On' : 'Off' },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Banner Block */}
        <div className={styles.bannerBlock}>
          <div className={styles.bannerBg} style={{ backgroundImage: `url('${data.user.banner}')` }} />
          <div className={styles.bannerOverlay} />
          <div className={styles.bannerContent}>
            <div className={styles.avatarWrap}>
              <img src={data.user.avatar} alt={data.user.displayName} className={styles.avatarImg} />
              <button
                className={styles.avatarEditBtn}
                onClick={() => setAvatarEdited((value) => !value)}
                aria-label="Edit Avatar"
                aria-pressed={avatarEdited}
              >
                {avatarEdited ? <IconCheck size={14} /> : <IconEdit size={14} />}
              </button>
            </div>

            <div className={styles.userMeta}>
              <div className={styles.nameRow}>
                <span className={styles.displayName}>{data.user.displayName}</span>
                <span className={styles.verifiedIcon} title="Verified Avid Reader">
                  <IconCheck size={9} className={styles.checkTick} />
                </span>
              </div>
              <span className={styles.handle}>@{data.user.username} &middot; Joined {data.user.joinDate}</span>
              <p className={styles.bio}>{data.user.bio}</p>
              {editingProfile && (
                <Form method="post" className={styles.aboutList}>
                  <input name="displayName" defaultValue={data.user.displayName} className={styles.aboutValue} aria-label="Display name" />
                  <input name="bio" defaultValue={data.user.bio} className={styles.aboutValue} aria-label="Bio" />
                  <input name="avatarUrl" defaultValue={data.user.avatar} className={styles.aboutValue} aria-label="Avatar URL" />
                  <input name="bannerUrl" defaultValue={data.user.banner} className={styles.aboutValue} aria-label="Banner URL" />
                  <button type="submit" className={styles.editProfileBtn}>
                    <IconCheck size={14} /> Save
                  </button>
                </Form>
              )}
            </div>

            <button className={styles.editProfileBtn} onClick={() => setEditingProfile((value) => !value)} aria-pressed={editingProfile}>
              {editingProfile ? <IconCheck size={14} /> : <IconEdit size={14} />} {editingProfile ? 'Profile Saved' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className={styles.statCard}>
                <div className={styles.statIconBox} style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                  <Icon size={18} />
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statNum}>{stat.value}</span>
                  <span className={styles.statLabel}>{stat.label}</span>
                  <span className={styles.statSub}>{stat.sub}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tab row navigation */}
        <div className={styles.tabsRow} role="tablist">
          {(['Overview', 'Lists', 'Reviews', 'Comments', 'Bookmarks', 'Activity'] as const).map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab content split layout */}
        <div className={styles.splitGrid}>
          {/* Left Column widgets */}
          <div className={styles.leftCol}>
            {/* Currently Reading */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Currently Reading</h3>
                <Link to="/library" className={styles.panelLink}>
                  View all
                </Link>
              </div>
              <div className={styles.readingList}>
                {currentlyReading.map((novel) => (
                  <div key={novel.id} className={styles.readingItem}>
                    <div className={styles.readingLeft}>
                      <div className={styles.readingCoverWrap}>
                        <img src={novel.cover} alt={novel.title} className={styles.readingCoverImg} />
                      </div>
                      <div className={styles.readingInfo}>
                        <Link to={`/novel/${novel.slug}`} className={styles.readingTitle}>
                          {novel.title}
                        </Link>
                        <span className={styles.readingChapter}>Chapter {novel.currentChapter ?? 1}</span>
                      </div>
                    </div>
                    <div className={styles.readingRight}>
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${novel.progress}%` }} />
                      </div>
                      <span className={styles.progressPercent}>{novel.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recently Completed */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Recently Completed</h3>
                <Link to="/library" className={styles.panelLink}>
                  View all
                </Link>
              </div>
              <div className={styles.completedGrid}>
                {recentlyCompleted.map((novel) => (
                  <div key={novel.id} className={styles.gridCard}>
                    <div className={styles.gridCoverWrap}>
                      <Link to={`/novel/${novel.slug}`}>
                        <img src={novel.cover} alt={novel.title} className={styles.gridCover} />
                      </Link>
                      <div className={styles.checkmarkBadge}>
                        <IconCheck size={9} className={styles.checkTick} />
                      </div>
                    </div>
                    <div className={styles.gridInfo}>
                      <Link to={`/novel/${novel.slug}`} className={styles.gridTitle}>
                        {novel.title}
                      </Link>
                      <span className={styles.gridChapter}>Ch. {novel.currentChapter ?? novel.chapters}</span>
                      <span className={styles.gridDate}>{novel.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Favorite Genres */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Favorite Genres</h3>
              <div className={styles.genresRow}>
                {favoriteGenres.map((g: string) => (
                  <span key={g} className={styles.genreBadge}>
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column widgets */}
          <div className={styles.rightCol}>
            {/* About Me */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>About Me</h3>
              <div className={styles.aboutList}>
                {aboutMe.map((item) => (
                  <div key={item.label} className={styles.aboutRow}>
                    <span className={styles.aboutLabel}>{item.label}</span>
                    <span className={styles.aboutValue}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reading Preferences */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Reading Preferences</h3>
              <div className={styles.prefList}>
                {readingPreferences.map((pref) => (
                  <div key={pref.label} className={styles.prefRow}>
                    <span className={styles.prefLabel}>{pref.label}</span>
                    <span className={styles.prefValue}>{pref.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Social Links</h3>
              <div className={styles.socialsRow}>
                <button
                  className={styles.socialBtn}
                  onClick={() =>
                    setConnectedSocials((items) => {
                      const next = new Set(items);
                      next.has('discord') ? next.delete('discord') : next.add('discord');
                      return next;
                    })
                  }
                  aria-label="Discord"
                  aria-pressed={connectedSocials.has('discord')}
                >
                  <IconBrandDiscord size={18} />
                </button>
                <button
                  className={styles.socialBtn}
                  onClick={() =>
                    setConnectedSocials((items) => {
                      const next = new Set(items);
                      next.has('twitter') ? next.delete('twitter') : next.add('twitter');
                      return next;
                    })
                  }
                  aria-label="Twitter"
                  aria-pressed={connectedSocials.has('twitter')}
                >
                  <IconBrandTwitter size={18} />
                </button>
                <button
                  className={styles.addLinkBtn}
                  onClick={() => setCustomLinks((links) => [...links, `Link ${links.length + 1}`])}
                >
                  <IconPlus size={14} /> {customLinks.length > 0 ? `${customLinks.length} Links` : 'Add Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
