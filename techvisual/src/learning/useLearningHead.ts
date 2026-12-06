import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';
import { pageTitle } from '../seo/meta';
import { LEARNING_PAGES } from './catalogue';

export function useLearningHead(page: keyof typeof LEARNING_PAGES) {
  const { lang, t } = useI18n();
  const { title, description, path } = LEARNING_PAGES[page];
  useDocumentHead({
    title: pageTitle(t(title), t('site.name')),
    description: t(description),
    lang,
    path,
    canonicalPath: path,
    noindex: page === 'dashboard',
  });
}
