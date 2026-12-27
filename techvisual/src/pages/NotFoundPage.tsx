import { Link, Navigate, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';
import { pageTitle } from '../seo/meta';
import { legacyTarget } from './legacy';

export default function NotFoundPage() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const target = legacyTarget(pathname);
  useDocumentHead({ title: pageTitle(t('notFound.title'), t('site.name')), description: t('notFound.body'), path: pathname, noindex: true });
  if (target) return <Navigate to={target} replace />;
  return (
    <section className="not-found" data-testid="not-found">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <p>
        <Link to="/">{t('notFound.back')}</Link> · <Link to="/search">{t('nav.search')}</Link>
      </p>
      <ul className="link-list">
        <li><Link to="/career-paths">{t('nav.careerPaths')}</Link></li>
        <li><Link to="/learn">{t('nav.learn')}</Link></li>
        <li><Link to="/programming">{t('nav.programming')}</Link></li>
        <li><Link to="/my-learning">{t('nav.myLearning')}</Link></li>
      </ul>
    </section>
  );
}
