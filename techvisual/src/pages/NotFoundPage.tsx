import { useRef, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { startingTracks } from '../data/startingTracks';
import { useI18n } from '../i18n/useI18n';
import { cleanQuery, newSearchId, rememberSearch } from '../lib/searchSession';
import { MAX_QUERY_LENGTH } from '../platform/search/search';
import { useDocumentHead } from '../lib/useDocumentHead';
import { pageTitle } from '../seo/meta';
import { legacyTarget } from './legacy';

export default function NotFoundPage() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const target = legacyTarget(pathname);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchId = newSearchId();
    rememberSearch(searchId, cleanQuery(input.current?.value.trim() ?? ''));
    navigate('/search', { state: { searchId } });
  }

  useDocumentHead({ title: pageTitle(t('notFound.title'), t('site.name')), description: t('notFound.body'), path: pathname, noindex: true });
  if (target) return <Navigate to={target} replace />;
  return (
    <section className="not-found" data-testid="not-found">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <form className="field not-found__search" role="search" aria-labelledby="not-found-search-label" onSubmit={search}>
        <label id="not-found-search-label" htmlFor="not-found-query">{t('search.label')}</label>
        <input
          id="not-found-query" type="search" ref={input} maxLength={MAX_QUERY_LENGTH}
          placeholder={t('search.placeholder')} enterKeyHint="search" autoComplete="off" spellCheck={false}
        />
        <button type="submit" className="btn btn--primary">{t('nav.search')}</button>
      </form>
      <p className="not-found__actions">
        <Link className="btn" to="/">{t('notFound.back')}</Link>
        <Link className="btn" to="/search">{t('notFound.browse')}</Link>
      </p>
      <h2>{t('notFound.start')}</h2>
      <ul className="not-found__tracks">
        {startingTracks.map(({ path, name, goal }) => (
          <li key={path}>
            <Link to={path}>
              <strong lang="en">{name}</strong>
              <span>{t(goal)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="link-list">
        <li><Link to="/career-paths">{t('nav.careerPaths')}</Link></li>
        <li><Link to="/learn">{t('nav.learn')}</Link></li>
        <li><Link to="/programming">{t('nav.programming')}</Link></li>
        <li><Link to="/my-learning">{t('nav.myLearning')}</Link></li>
      </ul>
    </section>
  );
}
