import { Outlet } from 'react-router';
import { NovelyaSidebar } from '~/components/novelya-sidebar/novelya-sidebar';
import { NovelyaTopbar } from '~/components/novelya-topbar/novelya-topbar';
import { NovelyaBottomNav } from '~/components/novelya-bottom-nav/novelya-bottom-nav';
import styles from './app-layout.module.css';

export default function AppLayout() {
  return (
    <div className={styles.appShell}>
      <NovelyaSidebar />
      <NovelyaTopbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <NovelyaBottomNav />
    </div>
  );
}
