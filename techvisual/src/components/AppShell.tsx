import { lazy, Suspense, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { NAV_GROUPS, NAV_ITEMS } from '../data/nav';
import { useI18n } from '../i18n/useI18n';
import { useTheme } from '../lib/theme';
import { silenceLegacyNarration } from '../lib/legacyAudio';
import { Icon } from './Icons';
import { SearchSubmission } from './searchSubmission';
import { PageErrorBoundary } from './LoadError';

import { useProgress } from '../platform/progress/store';

const StudyBanner = lazy(() => import('./StudyFlow').then(module => ({ default: module.StudyBanner })));

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const progress = useProgress();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(() =>
    pathname === '/search' ? new URLSearchParams(search).get('q')?.slice(0, 100) ?? '' : '',
  );
  // Keep old bookmarks working, but strip the legacy free-text parameter
  // from the address and history. New searches never generate it.
  useEffect(() => {
    if (pathname !== '/search') return;
    const params = new URLSearchParams(search);
    if (params.has('q')) {
      params.delete('q');
      navigate({ pathname, search: params.toString() }, { replace: true });
    }
  }, [navigate, pathname, search]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    if (pathname !== '/search') setSubmitted('');
  }
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Cancel any leftover speech when moving between pages.
  useEffect(() => {
    silenceLegacyNarration();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        {t('a11y.skipLink')}
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label={`${t('site.name')} – ${t('nav.home')}`}>
            <img className="brand__mark" src="/favicon.svg" width="40" height="40" alt="" />
            <span className="brand__name">{t('site.name')}</span>
          </Link>
          <nav className="primary-nav" aria-label={t('nav.primary')}>
            <ul>
              {NAV_ITEMS.filter((i) => i.path === '/' || (i.primary && i.path !== '/my-learning')).map((i) => (
                <li key={i.path}>
                  <NavLink to={i.path}>{t(i.short ?? i.label)}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="more-wrap">
            <button
              ref={toggleRef}
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((o) => !o)}
              data-testid="menu-toggle"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
              <span>{menuOpen ? t('nav.closeMenu') : t('nav.menu')}</span>
              <b>{t('nav.more')} <Icon name="chevron"/></b>
            </button>
          </div>
          <div className="site-header__tools">
            <HeaderSearch onSubmit={setSubmitted} />
            <ThemeToggle />
            <NavLink className="learning-link" to="/my-learning"><Icon name="cap"/>{t('nav.myLearning')}</NavLink>
          </div>
        </div>
        <div id={menuId} className="menu-panel" hidden={!menuOpen} data-testid="menu-panel">
          <nav className="container menu-panel__inner" aria-label={t('nav.menu')}>
            {NAV_GROUPS.map((g) => (
              <div key={g.label} className="menu-panel__group">
                <p className="menu-panel__heading">{t(g.label)}</p>
                <ul>
                  {g.items.map((i) => (
                    <li key={i.path}>
                      <NavLink to={i.path} end={i.path === '/'}>
                        {t(i.label)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="container site-main" data-home={pathname === '/' || undefined}>
        <PageErrorBoundary resetKey={pathname}>
          {(progress.careerPath || progress.studyTopic) && <Suspense fallback={null}><StudyBanner /></Suspense>}
          <SearchSubmission.Provider value={{ query: submitted, setQuery: setSubmitted }}>
            <Suspense fallback={<p className="loading">{t('loading')}</p>}>{children}</Suspense>
          </SearchSubmission.Provider>
        </PageErrorBoundary>
      </main>
      <nav className="mobile-tabs" aria-label={t('nav.quick')}>
        {([
          ['/career-paths','nav.pathsShort','path'], ['/learn','nav.learnShort','learn'],
          ['/labs','nav.labsShort','lab'], ['/my-learning','nav.myLearning','profile'],
        ] as const).map(([to,label,icon]) =>
          <NavLink key={to} to={to}><Icon name={icon}/>{t(label)}</NavLink>)}
      </nav>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <nav aria-label={t('nav.groupSite')}>
            <ul className="site-footer__links">
              {NAV_ITEMS.filter((i) => i.path !== '/').map((i) => (
                <li key={i.path}>
                  <Link to={i.path}>{t(i.label)}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>{t('footer.privacy')}</p>
          <p>{t('footer.free')}</p>
          <p className="site-footer__tagline" lang="en">
            {t('site.name')} — {t('site.tagline')}
          </p>
        </div>
      </footer>
    </>
  );
}

function HeaderSearch({ onSubmit }: { onSubmit: (query: string) => void }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function showSearch(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (input.current?.offsetWidth) input.current.select();
      else navigate('/search');
    }
    document.addEventListener('keydown', showSearch);
    return () => document.removeEventListener('keydown', showSearch);
  }, [navigate]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(q.trim());
    setQ('');
    navigate('/search');
  };
  return (
    <form role="search" aria-label={t('search.site')} className="header-search" onSubmit={submit}>
      <label htmlFor="header-search-input" className="visually-hidden">
        {t('search.label')}
      </label>
      <input
        id="header-search-input"
        ref={input}
        aria-keyshortcuts="Control+k Meta+k"
        type="search"
        autoComplete="off"
        spellCheck={false}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('search.placeholder')}
        maxLength={100}
        data-testid="header-search"
      />
      <button type="submit" className="icon-btn" aria-label={t('search.submit')} title={t('search.submit')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>
      <kbd aria-hidden="true">{navigator.platform?.includes('Mac') ? '⌘' : 'Ctrl'} K</kbd>
    </form>
  );
}

function ThemeToggle() {
  const { t } = useI18n();
  const [theme, toggle] = useTheme();
  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark');
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={label} title={label} data-testid="theme-toggle" data-theme-current={theme}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {theme === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
}
