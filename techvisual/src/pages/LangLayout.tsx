import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { I18nProvider } from '../i18n/I18nProvider';
import { DEFAULT_LANG, isLang } from '../i18n/languages';
import { storeLang } from '../i18n/preference';

export default function LangLayout() {
  const { lang } = useParams();
  const { pathname } = useLocation();

  useEffect(() => {
    if (isLang(lang)) storeLang(lang);
  }, [lang]);

  // Move focus to the top on navigation so keyboard and screen-reader users start at the new page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!isLang(lang)) return <Navigate to={`/${DEFAULT_LANG}/not-found`} replace />;
  return (
    <I18nProvider lang={lang}>
      <AppShell>
        <Outlet />
      </AppShell>
    </I18nProvider>
  );
}
