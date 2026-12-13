import { lazy, Suspense, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { NAV_GROUPS, NAV_ITEMS } from '../data/nav';
import { useI18n } from '../i18n/useI18n';
import { useTheme } from '../lib/theme';
import { silenceLegacyNarration } from '../lib/legacyAudio';
import { Icon } from './Icons';
import { PageErrorBoundary } from './LoadError';

import { useProgress } from '../platform/progress/store';

const StudyBanner = lazy(() => import('./StudyFlow').then(module => ({ default: module.StudyBanner })));

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const progress = useProgress();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  // Close the menu after navigating (derived during render, no effect needed).
  if (menuOpen && openedAt !== pathname) setMenuOpen(false);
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
            <BrandMark />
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
              onClick={() => {
                setOpenedAt(pathname);
                setMenuOpen((o) => !o);
              }}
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
            <HeaderSearch />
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
          <Suspense fallback={<p className="loading">{t('loading')}</p>}>{children}</Suspense>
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
          <p className="site-footer__tagline">
            {t('site.name')} — {t('site.tagline')}
          </p>
        </div>
      </footer>
    </>
  );
}

function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="brand-prism" x1="0" y1=".2" x2="1" y2=".8">
          <stop stopColor="#ceafff"/><stop offset=".55" stopColor="#955aff"/><stop offset="1" stopColor="#655aff"/>
        </linearGradient>
        <linearGradient id="brand-base"><stop stopColor="#8e73ff"/><stop offset="1" stopColor="#45cfff"/></linearGradient>
      </defs>
      <path fill="url(#brand-prism)" d="m2 10 16-8a4 4 0 0 1 4 0l16 8q2 1 0 2L22 20a4 4 0 0 1-4 0L2 12q-2-1 0-2Z"/>
      <path fill="#9074ff" d="m2 19 5-2.5L18 22a4 4 0 0 0 4 0l11-5.5 5 2.5q2 1 0 2l-16 8a4 4 0 0 1-4 0L2 21q-2-1 0-2Z"/>
      <path fill="url(#brand-base)" d="m2 28 5-2.5L18 31a4 4 0 0 0 4 0l11-5.5 5 2.5q2 1 0 2l-16 8a4 4 0 0 1-4 0L2 30q-2-1 0-2Z"/>
    </svg>
  );
}

function HeaderSearch() {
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
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search');
  };
  return (
    <form role="search" className="header-search" onSubmit={submit}>
      <label htmlFor="header-search-input" className="visually-hidden">
        {t('search.label')}
      </label>
      <input
        id="header-search-input"
        ref={input}
        aria-keyshortcuts="Control+k Meta+k"
        type="search"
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
