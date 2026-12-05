import { pageTitle } from '../seo/meta';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadContent } from '../content/loader';
import type { LessonContent } from '../content/schema';
import { useI18n } from '../i18n/useI18n';
import { LESSON_MODULES } from '../lessons/modules';
import { findLesson, lessonSummaryKey, lessonTitleKey } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from './NotFoundPage';

/** Lesson route: published lessons load their code and content lazily; planned ones show a placeholder. */
export default function LessonPage() {
  const { slug } = useParams();
  const lesson = findLesson(slug);
  if (!lesson) return <NotFoundPage />;
  const Module = LESSON_MODULES[lesson.id];
  if (lesson.status !== 'published' || !Module) return <PlannedLesson id={lesson.id} />;
  return <PublishedLesson id={lesson.id} Module={Module} />;
}

function PublishedLesson({ id, Module }: { id: string; Module: (typeof LESSON_MODULES)[string] }) {
  const { lang, t } = useI18n();
  const [loaded, setLoaded] = useState<{ key: string; content: LessonContent } | null>(null);
  const key = `${id}/${lang}`;
  const content = loaded?.key === key ? loaded.content : null;

  useEffect(() => {
    let alive = true;
    loadContent<LessonContent>(id, lang).then((c) => alive && setLoaded({ key, content: c }));
    return () => {
      alive = false;
    };
  }, [id, lang, key]);

  useDocumentHead({
    title: pageTitle(content?.title ?? t(lessonTitleKey(id)), t('site.name')),
    description: content?.metaDescription ?? t(lessonSummaryKey(id)),
    lang,
    path: `/${id}`,
  });

  if (!content) return <p className="loading">{t('loading')}</p>;
  return <Module content={content} />;
}

function PlannedLesson({ id }: { id: string }) {
  const { lang, t } = useI18n();
  const title = t(lessonTitleKey(id));
  useDocumentHead({ title: `${title} – ${t('site.name')}`, description: t(lessonSummaryKey(id)), lang, path: `/${id}`, noindex: true });
  return (
    <article className="lesson" data-testid="lesson-placeholder">
      <p>
        <Link to={`/${lang}`} className="back-link">← {t('lesson.backHome')}</Link>
      </p>
      <h1>{title}</h1>
      <p className="lesson__summary">{t(lessonSummaryKey(id))}</p>
      <p className="badge">{t('status.inProgress')}</p>
      <p>{t('lesson.placeholder')}</p>
    </article>
  );
}
