import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';

export default function NotFoundPage() {
  const { lang, t } = useI18n();
  useDocumentHead({ title: `${t('notFound.title')} – ${t('site.name')}`, description: t('notFound.body'), lang, path: '/not-found', noindex: true });
  return (
    <article className="not-found" data-testid="not-found">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <p>
        <Link to={`/${lang}`}>{t('notFound.back')}</Link>
      </p>
    </article>
  );
}
