import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { NetworkPreview } from '../components/NetworkPreview';
import { Icon } from '../components/Icons';
import { useDocumentHead } from '../lib/useDocumentHead';
import { homeTitle } from '../seo/meta';

const HomeCatalogue = lazy(() => import('./HomeCatalogue'));

export default function HomePage() {
  const { t } = useI18n();
  useDocumentHead({ title: homeTitle(t('site.name'), t('site.tagline')), description: t('site.metaDescription'), path: '/', type: 'website' });

  return (
    <>
      <section className="welcome" aria-labelledby="home-title">
        <div className="welcome__copy">
          <div className="free-note"><Icon name="ai"/> {t('home.free')}</div>
          <h1 id="home-title">{t('home.title')} <em>{t('home.emphasis')}</em></h1>
          <p>{t('home.blurb')}</p>
          <div className="hero__actions">
            <Link to="/career-paths" className="btn btn--primary" data-testid="cta-paths">{t('home.choose')} <Icon name="arrow"/></Link>
            <Link to="/learn" className="btn" data-testid="cta-learn"><Icon name="learn"/>{t('home.explore')}</Link>
          </div>
        </div>
        <NetworkPreview />
      </section>

      <Suspense fallback={<p className="loading">{t('loading')}</p>}>
        <HomeCatalogue />
      </Suspense>
    </>
  );
}
