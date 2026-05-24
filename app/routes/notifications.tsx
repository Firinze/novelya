import { useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import {
  IconBell,
  IconBook,
  IconCheck,
  IconChevronRight,
  IconSettings,
} from '@tabler/icons-react';
import { getNotificationsData, markAllNotificationsRead } from '~/models/novelya.server';
import styles from './notifications.module.css';

export function meta() {
  return [{ title: 'Notifications — Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  return getNotificationsData(request);
}

export async function action({ request }: { request: Request }) {
  await markAllNotificationsRead(request);
  return redirect('/notifications');
}

export default function NotificationsPage() {
  const data = useLoaderData<typeof loader>();
  const [activeTab, setActiveTab] = useState<'All' | 'Unread' | 'Updates' | 'System'>('All');
  const [pushEnabled, setPushEnabled] = useState(false);
  const unreadCount = data.notifications.filter((item) => !item.read).length;
  const visibleNotifications = data.notifications.filter((notif) => {
    if (activeTab === 'Unread') return !notif.read;
    if (activeTab === 'Updates') return notif.type === 'chapter' || notif.type === 'novel';
    if (activeTab === 'System') return notif.type === 'system' || notif.type === 'achievement';
    return true;
  });
  const summary = [
    { label: 'Total Notifications', value: data.notifications.length, color: '#32D583', icon: IconBell },
    { label: 'Unread', value: unreadCount, color: '#4DA3FF', icon: IconBell },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.mainCol}>
          <div className={styles.headerBlock}>
            <div>
              <h1 className={styles.titleText}>Notifications</h1>
              <p className={styles.subtitleText}>Stay updated with what matters to you.</p>
            </div>
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.tabsRow} role="tablist">
              {(['All', 'Unread', 'Updates', 'System'] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  <span>{tab}</span>
                  {tab === 'Unread' && unreadCount > 0 && <span className={styles.tabBadge}>{unreadCount}</span>}
                </button>
              ))}
            </div>

            <Form method="post">
              <button className={styles.markAllLink}>
                <IconCheck size={14} className={styles.checkIcon} />
                <span>Mark all as read</span>
              </button>
            </Form>
          </div>

          <div className={styles.notificationsList}>
            <div className={styles.groupBlock}>
              <h3 className={styles.groupHeader}>Recent</h3>
              <div className={styles.groupList}>
                {visibleNotifications.map((notif) => {
                  const Icon = notif.type === 'chapter' ? IconBook : IconBell;
                  return (
                    <Link
                      key={notif.id}
                      to={notif.actionUrl || '/notifications'}
                      className={`${styles.notifRow} ${!notif.read ? styles.notifUnreadRow : ''}`}
                    >
                      <div className={styles.notifLeft}>
                        <div className={styles.iconWrap} style={{ backgroundColor: 'rgba(124, 77, 255, 0.15)', color: '#7C4DFF' }}>
                          <Icon size={18} />
                        </div>
                        <div className={styles.notifTextCol}>
                          <span className={styles.notifTitle}>{notif.title}</span>
                          <p className={styles.notifDesc}>{notif.message}</p>
                        </div>
                      </div>
                      <div className={styles.notifRight}>
                        <span className={styles.notifTime}>{notif.time}</span>
                        {!notif.read && <span className={styles.unreadDot} />}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <aside className={styles.sidebarCol}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Notification Preferences</h3>
              <IconSettings size={16} className={styles.headerIcon} />
            </div>
            <div className={styles.preferencesList}>
              <Link to="/settings" className={styles.panelLink}>
                Manage Preferences
              </Link>
            </div>
          </div>

          <div className={styles.newsletterPanel}>
            <div className={styles.newsletterContent}>
              <h3 className={styles.newsletterTitle}>Never miss an update!</h3>
              <p className={styles.newsletterDesc}>Enable push notifications for new chapters and activity.</p>
              <button className={styles.enableNotificationsBtn} onClick={() => setPushEnabled((value) => !value)} aria-pressed={pushEnabled}>
                {pushEnabled ? 'Notifications Enabled' : 'Enable Notifications'}
              </button>
            </div>
            <div className={styles.bellDecoration}>
              <IconBell size={76} className={styles.bellDecorIcon} />
            </div>
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Summary</h3>
            <div className={styles.summaryList}>
              {summary.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className={styles.summaryRow}>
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
