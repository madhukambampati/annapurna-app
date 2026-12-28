import { lazy } from '../lib/lazy';
import { Suspense } from 'react';
import { LANGUAGE_NAMES, type Lang } from '../i18n/languages';
import { UI_MESSAGES } from '../i18n/messages';
import { Link, useOutletContext } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { NetworkPreview } from '../components/NetworkPreview';
import { Icon } from '../components/Icons';
import { useDocumentHead } from '../lib/useDocumentHead';
import { homeTitle } from '../seo/meta';

const HomeCatalogue = lazy(() => import('./HomeCatalogue'));

export default function HomePage() {
  const { t, lang } = useI18n();
  const chooseLanguage = useOutletContext<(language: Lang) => void>();
  const other = lang === 'te' ? 'en' : 'te';
  useDocumentHead({ title: homeTitle(t('site.name'), t('site.tagline')), description: t('site.metaDescription'), path: '/', type: 'website' }, lang);

  return (
    <>
      <section className="welcome" aria-labelledby="home-title">
        <div className="welcome__copy">
          <div className="welcome__options">
            <div className="free-note"><Icon name="ai"/> {t('home.free')}</div>
            <button type="button" className="home-language" lang={other} data-testid="home-language"
              aria-label={UI_MESSAGES[other]['home.switch']} onClick={() => chooseLanguage(other)}>
              <Icon name="globe"/>{LANGUAGE_NAMES[other]}
            </button>
          </div>
          <h1 id="home-title">{t('home.title')} <em>{t('home.emphasis')}</em></h1>
          <p>{t('home.blurb')}</p>
          <div className="hero__actions">
            <Link to="/programming/python?unit=first-greeting" className="btn btn--primary" data-testid="cta-start">{t('home.start')} <Icon name="arrow"/></Link>
            <div className="hero__actions">
              <Link to="/career-paths" className="btn" data-testid="cta-paths">{t('home.choose')}</Link>
              <Link to="/learn" className="btn" data-testid="cta-learn"><Icon name="learn"/>{t('home.explore')}</Link>
            </div>
          </div>
          {lang === 'te' && <div className="home-language-note">
            {t('home.scope')} <Link to="/help" state={{ answerLanguage: 'te' }}>{t('home.getHelp')}</Link>
          </div>}
        </div>
        <NetworkPreview lang={lang} />
      </section>

      <Suspense fallback={<p className="loading">{t('loading')}</p>}>
        <HomeCatalogue />
      </Suspense>
    </>
  );
}
