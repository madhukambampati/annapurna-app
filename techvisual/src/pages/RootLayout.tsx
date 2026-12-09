import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { I18nProvider } from '../i18n/I18nProvider';

export default function RootLayout() {
  const { pathname, hash } = useLocation();
  // Start each new page at the top.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <I18nProvider lang="en">
      <AppShell>
        <Outlet />
      </AppShell>
    </I18nProvider>
  );
}
