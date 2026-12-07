import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { loadContent } from '../content/loader';
import { LoadError } from '../components/LoadError';
import type { LessonContent } from '../content/schema';
import { findTopic } from '../data/topics';
import { useI18n } from '../i18n/useI18n';
import { LESSON_MODULES } from '../lessons/modules';
import { findLessonBySlug, lessonPath, type LessonEntry } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import { lessonOgImage, pageTitle } from '../seo/meta';
import NotFoundPage from './NotFoundPage';

/** /learn/:topicId/:lessonSlug — loads the lesson's code and content lazily. */
export default function LessonPage() {
  const { topicId, lessonSlug } = useParams();
  const lesson = findLessonBySlug(topicId, lessonSlug);
  if (!lesson || !LESSON_MODULES[lesson.id]) return <NotFoundPage />;
  return <PublishedLesson key={lesson.id} lesson={lesson} />;
}

function PublishedLesson({ lesson }: { lesson: LessonEntry }) {
  const { t } = useI18n();
  const Module = LESSON_MODULES[lesson.id]!;
  const [content, setContent] = useState<LessonContent | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadContent<LessonContent>(lesson.id, 'en').then(
      (c) => alive && setContent(c),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [lesson.id]);

  const topic = findTopic(lesson.topic)!;
  useDocumentHead({
    title: pageTitle(content?.title ?? lesson.title, t('site.name')),
    description: content?.metaDescription ?? lesson.summary,
    path: lessonPath(lesson),
    image: lessonOgImage(lesson.id),
    type: 'article',
    breadcrumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.learn'), path: '/learn' },
      { name: topic.name, path: `/learn/${topic.id}` },
      { name: lesson.title, path: lessonPath(lesson) },
    ],
  });

  // Browsers remember a failed module download, so "Try again" reloads the page.
  if (!content && failed) return <LoadError />;
  if (!content) return <p className="loading">{t('loading')}</p>;
  return <Module content={content} />;
}
