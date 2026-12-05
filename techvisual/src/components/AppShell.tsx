import { Suspense, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { LanguageSwitcher } from './LanguageSwitcher';

export function AppShell({ children }: { children: ReactNode }) {
  const { lang, t, isDraftTranslation } = useI18n();
  return (
    <>
      <a className="skip-link" href="#main">
        {t('a11y.skipLink')}
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to={`/${lang}`} className="brand" aria-label={`${t('site.name')} – ${t('nav.home')}`}>
            <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="8" />
              <circle cx="9" cy="16" r="3.2" />
              <circle cx="23" cy="9" r="3.2" />
              <circle cx="23" cy="23" r="3.2" />
              <path d="M12 15l8-4.5M12 17l8 4.5" />
            </svg>
            <span className="brand__name">{t('site.name')}</span>
          </Link>
          <LanguageSwitcher />
        </div>
      </header>
      {isDraftTranslation && (
        <p className="draft-notice" role="note" data-testid="draft-notice">
          <span className="container">{t('translation.draftNotice')}</span>
        </p>
      )}
      <main id="main" tabIndex={-1} className="container site-main">
        <Suspense fallback={<p className="loading">{t('loading')}</p>}>{children}</Suspense>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>{t('footer.privacy')}</p>
          <p className="site-footer__tagline">{t('site.tagline')}</p>
        </div>
      </footer>
    </>
  );
}
