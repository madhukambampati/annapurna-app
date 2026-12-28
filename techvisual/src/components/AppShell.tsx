import { lazy } from '../lib/lazy';
import { Suspense, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_GROUPS, NAV_ITEMS } from '../data/nav';
import {
  ASSESSMENTS_PAGE, CAREER_PAGE, COMPARE_PAGE, INTERVIEWS_PAGE, LABS_PAGE, LEARN_PAGE, PROJECTS_PAGE,
  SEARCH_PAGE, TROUBLESHOOTING_PAGE, VISUAL_PAGE, WORKPLACE_PAGE,
} from '../data/pages';
import { LANGUAGE_COURSES, PROGRAMMING } from '../programming/catalogue';
import { useI18n } from '../i18n/useI18n';
import { useTheme } from '../lib/theme';
import { useVisitorCounts } from '../lib/useVisitorCounts';
import { HeaderSearch } from './HeaderSearch';
import { silenceLegacyNarration } from '../lib/legacyAudio';
import { Icon } from './Icons';
import { PageErrorBoundary } from './LoadError';
import { pageTitle } from '../seo/meta';

import { useProgress } from '../platform/progress/store';

const StudyBanner = lazy(() => import('./StudyFlow').then(module => ({ default: module.StudyBanner })));

// Use public section copy while navigating inside the app. Keep full lesson
// content, simulations and the searchable catalogue out of the initial bundle.
const openings = new Map([
  ['learn', LEARN_PAGE], ['career-paths', CAREER_PAGE], ['programming', PROGRAMMING],
  ['visual-learning', VISUAL_PAGE], ['labs', LABS_PAGE], ['troubleshooting', TROUBLESHOOTING_PAGE],
  ['compare', COMPARE_PAGE], ['interviews', INTERVIEWS_PAGE], ['assessments', ASSESSMENTS_PAGE],
  ['projects', PROJECTS_PAGE], ['workplace', WORKPLACE_PAGE], ['search', SEARCH_PAGE],
]);

function RouteLoading() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [, section = '', id] = pathname.split('/');
  const course = section === 'programming' && id ? LANGUAGE_COURSES.find(item => item.id === id) : undefined;
  const page = openings.get(section);
  const nav = NAV_ITEMS.find(item => item.path === '/' + section);
  const heading = course?.name ?? page?.title ?? (nav && t(nav.label));
  const label = t('loading');
  const title = pageTitle(heading ? heading + ' · ' + label : label, t('site.name'));
  useLayoutEffect(() => {
    // A direct visit already has the correct prerendered title and introduction.
    if (!document.getElementById('first-read')) document.title = title;
  }, [title]);
  // A placeholder heading on the initial visit would dismiss the more
  // detailed static opening before the real page has finished loading.
  if (document.documentElement.hasAttribute('data-opening') || !heading) {
    return <p className="loading" role="status">{label}</p>;
  }
  const intro = course?.summary ?? page?.intro;
  return (
    <div className="page-header loading" role="status">
      <h1>{heading}</h1>
      {intro && <p>{intro}</p>}
      <p>{label}</p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const progress = useProgress();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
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
            <HeaderSearch key={pathname} onFocus={() => setMenuOpen(false)} />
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
          {(progress.studyPath || progress.careerPath || progress.studyTopic) &&
            <Suspense fallback={null}><StudyBanner /></Suspense>}
          {/* A new path needs its own boundary. Otherwise the router transition
              retains the previous page while the new chunk downloads. Hash and
              filter changes must preserve the current lesson or lab. */}
          <Suspense key={pathname} fallback={<RouteLoading />}>{children}</Suspense>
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
          <FooterVisitors />
        </div>
      </footer>
    </>
  );
}

function FooterVisitors() {
  const { t, lang } = useI18n();
  const anchor = useRef<HTMLDivElement>(null);
  const counts = useVisitorCounts(anchor);
  return (
    <div ref={anchor}>
      {counts && (
        <Link className="visitor-count" to="/privacy#visitor-count" title={t('footer.estimates')}>
          <span className="visitor-count__month">
            <strong>{counts.monthly.toLocaleString(lang)}</strong>{' '}
            <span>{t('footer.monthly')} <small>{t('footer.period')}</small></span>
          </span>{' '}
          <span>
            <span className="visitor-count__now">{t('footer.hereNow', { count: counts.live.toLocaleString(lang) })}</span>{' '}
            <small>{t('footer.live')}</small>
          </span>{' '}
          <span className="visually-hidden">{t('footer.estimates')}</span>
        </Link>
      )}
    </div>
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
