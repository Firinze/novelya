import { Outlet, useLoaderData } from 'react-router';
import { NovelyaSidebar } from '~/components/novelya-sidebar/novelya-sidebar';
import { NovelyaTopbar } from '~/components/novelya-topbar/novelya-topbar';
import { NovelyaBottomNav } from '~/components/novelya-bottom-nav/novelya-bottom-nav';
import { NovelyaFooter } from '~/components/novelya-footer/novelya-footer';
import { getAppShellData } from '~/models/novelya.server';
import styles from './app-layout.module.css';

export async function loader({ request }: { request: Request }) {
  return getAppShellData(request);
}

export default function AppLayout() {
  const { user, unreadCount } = useLoaderData<typeof loader>();

  return (
    <div className={styles.appShell}>
      <NovelyaSidebar />
      <NovelyaTopbar user={user} unreadCount={unreadCount} />
      <main className={styles.main}>
        <Outlet />
        <NovelyaFooter />
      </main>
      <NovelyaBottomNav />
    </div>
  );
}
