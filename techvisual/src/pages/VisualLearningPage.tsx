import { LessonCard } from '../components/LessonCard';
import { PageHeader } from '../components/ui';
import { VISUAL_PAGE } from '../data/pages';
import { LESSON_SEQUENCE } from '../data/sequence';
import { useI18n } from '../i18n/useI18n';
import { findLesson } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import { pageTitle } from '../seo/meta';

export default function VisualLearningPage() {
  const { t } = useI18n();
  useDocumentHead({ title: pageTitle(VISUAL_PAGE.title, t('site.name')), description: VISUAL_PAGE.description, path: '/visual-learning' });
  return (
    <>
      <PageHeader title={VISUAL_PAGE.title} intro={<p>{VISUAL_PAGE.intro}</p>} crumbs={[{ name: t('nav.home'), path: '/' }, { name: t('nav.visual'), path: '/visual-learning' }]} />
      <h2>Animated diagrams, in learning order</h2>
      <ul className="card-grid">
        {LESSON_SEQUENCE.map((id) => (
          <LessonCard key={id} lesson={findLesson(id)!} showTopic />
        ))}
      </ul>
    </>
  );
}
