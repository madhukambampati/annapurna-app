import { useEffect, useState, useSyncExternalStore } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { I18nProvider } from '../i18n/I18nProvider';
import { useI18n } from '../i18n/useI18n';
import { downloadProgress } from '../lib/downloadProgress';
import { progressStore } from '../platform/progress/store';

import { getHomeLanguage, storeLang } from '../i18n/preference';
import type { Lang } from '../i18n/languages';

function StorageWarning() {
  const { t } = useI18n();
  const saved = useSyncExternalStore(progressStore.subscribe, progressStore.writable, () => true);
  if (saved) return null;
  return (
    <div className="notice storage-warning" role="alert" data-testid="storage-warning">
      <span>{t('storage.unsaved')}</span>
      <button type="button" className="btn" onClick={() => downloadProgress(progressStore.get())}>
        {t('storage.backup')}
      </button>
    </div>
  );
}

export default function RootLayout() {
  const { pathname, hash } = useLocation();
  // Re-read the preference on a new visit, including after Delete all data.
  // The in-memory choice also works when storage is unavailable.
  const [choice, setChoice] = useState<Lang>();
  const home = pathname === '/';
  if (!home && choice) setChoice(undefined);
  const chooseLanguage = (next: Lang) => {
    storeLang(next);
    setChoice(next);
  };

  // Start each new page at the top.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <I18nProvider lang={home ? choice ?? getHomeLanguage() : 'en'}>
      <AppShell>
        <StorageWarning />
        <Outlet context={chooseLanguage} />
      </AppShell>
    </I18nProvider>
  );
}
