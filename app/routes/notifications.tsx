import { useState } from 'react';
import { Link } from 'react-router';
import {
  IconBell,
  IconBook,
  IconCheck,
  IconSettings,
  IconChevronRight,
  IconUsers,
  IconMessage,
  IconDots,
  IconAward,
  IconAdjustments,
} from '@tabler/icons-react';
import styles from './notifications.module.css';

export function meta() {
  return [{ title: 'Notifications — Novelya' }];
}

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Unread' | 'Updates' | 'Mentions' | 'System'>('All');
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      group: 'Today',
      type: 'chapter',
      title: 'New chapter released',
      desc: 'The Shadow Sovereign - Chapter 186: The True Heir is now available!',
      time: '2m ago',
      unread: true,
      icon: IconBook,
      color: '#7C4DFF',
    },
    {
      id: '2',
      group: 'Today',
      type: 'author',
      title: 'Author update',
      desc: 'Nightfall Studios posted a note: "Thanks for your amazing support!"',
      time: '35m ago',
      unread: true,
      avatar: '/novels/solo-leveling.jpg',
      authorName: 'Nightfall Studios',
    },
    {
      id: '3',
      group: 'Today',
      type: 'reminder',
      title: 'Reading reminder',
      desc: 'You haven\'t read in 2 days. Continue reading The Shadow Sovereign?',
      time: '2h ago',
      unread: true,
      icon: IconBook,
      color: '#7C4DFF',
    },
    {
      id: '4',
      group: 'Yesterday',
      type: 'chapter',
      title: 'New chapter released',
      desc: 'Chronicles of the Frostborn - Chapter 242: Frozen Resolve is now available!',
      time: 'Yesterday, 9:41 PM',
      unread: true,
      icon: IconBook,
      color: '#7C4DFF',
    },
    {
      id: '5',
      group: 'Yesterday',
      type: 'follower',
      title: 'New follower',
      desc: 'Luna_Reader is now following you.',
      time: 'Yesterday, 7:15 PM',
      unread: true,
      avatar: '/novels/omniscient-reader.jpg',
      followerName: 'Luna_Reader',
    },
    {
      id: '6',
      group: 'Yesterday',
      type: 'system',
      title: 'System notification',
      desc: 'We\'ve updated our Terms of Service and Privacy Policy.',
      time: 'Yesterday, 1:08 PM',
      unread: false,
      icon: IconSettings,
      color: '#4DA3FF',
    },
    {
      id: '7',
      group: 'May 28, 2024',
      type: 'chapter',
      title: 'New chapter released',
      desc: 'System: Infinite Loading - Chapter 321: Breakthrough is now available.',
      time: 'May 28, 11:36 PM',
      unread: false,
      icon: IconBook,
      color: '#4DA3FF',
    },
    {
      id: '8',
      group: 'May 28, 2024',
      type: 'achievement',
      title: 'Achievement unlocked',
      desc: 'You unlocked "Dedicated Reader" — Read 100 chapters!',
      time: 'May 28, 8:20 PM',
      unread: false,
      icon: IconAward,
      color: '#FF5D73',
    },
  ]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markSingleRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, unread: false } : n));
  };

  const preferences = [
    { name: 'New Chapter Releases', value: 'All' },
    { name: 'Author Updates', value: 'All' },
    { name: 'Mentions & Replies', value: 'All' },
    { name: 'Follows', value: 'All' },
    { name: 'Comments', value: 'All' },
    { name: 'System Notifications', value: 'All' },
    { name: 'Promotions', value: 'Off' },
  ];

  const quickActions = [
    { name: 'Mark all as read', action: markAllRead },
    { name: 'Notification Settings', href: '#' },
    { name: 'Quiet Hours', value: 'Off' },
  ];

  const summary = [
    { label: 'Total Notifications', value: 128, color: '#32D583', icon: IconBell },
    { label: 'Unread', value: 3, color: '#4DA3FF', icon: IconBell },
    { label: 'This Week', value: 24, color: '#FF5D73', icon: IconBell },
    { label: 'This Month', value: 87, color: '#FFB547', icon: IconBell },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Main Column */}
        <div className={styles.mainCol}>
          {/* Header */}
          <div className={styles.headerBlock}>
            <div>
              <h1 className={styles.titleText}>Notifications</h1>
              <p className={styles.subtitleText}>Stay updated with what matters to you.</p>
            </div>
          </div>

          {/* Tabs row & Actions */}
          <div className={styles.controlsRow}>
            <div className={styles.tabsRow} role="tablist">
              {(['All', 'Unread', 'Updates', 'Mentions', 'System'] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  <span>{tab}</span>
                  {(tab === 'All' || tab === 'Unread') && (
                    <span className={styles.tabBadge}>3</span>
                  )}
                </button>
              ))}
            </div>

            <button className={styles.markAllLink} onClick={markAllRead}>
              <IconCheck size={14} className={styles.checkIcon} />
              <span>Mark all as read</span>
            </button>
          </div>

          {/* Grouped Notifications List */}
          <div className={styles.notificationsList}>
            {['Today', 'Yesterday', 'May 28, 2024'].map((grp) => {
              const grpNotifs = notifications.filter((n) => n.group === grp);
              if (grpNotifs.length === 0) return null;

              return (
                <div key={grp} className={styles.groupBlock}>
                  <h3 className={styles.groupHeader}>{grp}</h3>
                  <div className={styles.groupList}>
                    {grpNotifs.map((notif) => {
                      const Icon = notif.icon;
                      return (
                        <div
                          key={notif.id}
                          className={`${styles.notifRow} ${notif.unread ? styles.notifUnreadRow : ''}`}
                          onClick={() => markSingleRead(notif.id)}
                        >
                          <div className={styles.notifLeft}>
                            {notif.avatar ? (
                              <div className={styles.avatarWrap}>
                                <img src={notif.avatar} alt="" className={styles.avatarImg} />
                                <span className={styles.avatarBadge}>
                                  <IconCheck size={8} fill="currentColor" />
                                </span>
                              </div>
                            ) : (
                              <div
                                className={styles.iconWrap}
                                style={{ backgroundColor: `${notif.color}15`, color: notif.color }}
                              >
                                {Icon && <Icon size={18} />}
                              </div>
                            )}

                            <div className={styles.notifTextCol}>
                              <span className={styles.notifTitle}>{notif.title}</span>
                              <p className={styles.notifDesc}>{notif.desc}</p>
                            </div>
                          </div>

                          <div className={styles.notifRight}>
                            <span className={styles.notifTime}>{notif.time}</span>
                            {notif.unread && <span className={styles.unreadDot} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load older notifications */}
          <button className={styles.loadOlderBtn}>
            <span className={styles.refreshIcon}>🔄</span> Load older notifications
          </button>
        </div>

        {/* Right Sidebar */}
        <aside className={styles.sidebarCol}>
          {/* Notification Preferences */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Notification Preferences</h3>
              <IconSettings size={16} className={styles.headerIcon} />
            </div>
            <div className={styles.preferencesList}>
              {preferences.map((pref) => (
                <div key={pref.name} className={styles.prefRow}>
                  <span className={styles.prefName}>{pref.name}</span>
                  <div className={styles.prefValueBox}>
                    <span className={styles.prefValue}>{pref.value}</span>
                    <IconChevronRight size={12} className={styles.prefChevron} />
                  </div>
                </div>
              ))}
              <Link to="#" className={styles.panelLink}>
                Manage Preferences
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Quick Actions</h3>
            <div className={styles.quickActionsList}>
              {quickActions.map((qa, idx) => (
                <button
                  key={idx}
                  className={styles.qaRow}
                  onClick={qa.action ? qa.action : undefined}
                >
                  <div className={styles.qaLeft}>
                    <IconCheck size={16} className={styles.qaIcon} />
                    <span>{qa.name}</span>
                  </div>
                  {qa.value ? (
                    <span className={styles.qaVal}>{qa.value} <IconChevronRight size={12} /></span>
                  ) : (
                    <IconChevronRight size={14} className={styles.qaArrow} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Never miss an update bell panel */}
          <div className={styles.newsletterPanel}>
            <div className={styles.newsletterContent}>
              <h3 className={styles.newsletterTitle}>Never miss an update!</h3>
              <p className={styles.newsletterDesc}>
                Enable push notifications to get instant updates about new chapters and important activity.
              </p>
              <button className={styles.enableNotificationsBtn}>
                Enable Notifications
              </button>
            </div>
            <div className={styles.bellDecoration}>
              <IconBell size={76} className={styles.bellDecorIcon} />
            </div>
          </div>

          {/* Summary Panel */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Summary</h3>
            <div className={styles.summaryList}>
              {summary.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className={styles.summaryRow}>
                    <div className={styles.summaryLeft}>
                      <div className={styles.summaryIconBox} style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                        <Icon size={16} />
                      </div>
                      <span>{item.label}</span>
                    </div>
                    <span className={styles.summaryValue}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
