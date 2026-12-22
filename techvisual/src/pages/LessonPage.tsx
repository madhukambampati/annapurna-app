import { useEffect, useState } from 'react';
import modules from '../studio/bridges.json' with { type:'json' };
import { Link, useParams } from 'react-router-dom';
import { loadContent } from '../content/loader';
import { LoadError } from '../components/LoadError';
import type { LessonContent } from '../content/schema';
import { findTopic } from '../data/topics';
import { useI18n } from '../i18n/useI18n';
import { LESSON_MODULES, type LessonComponent } from '../lessons/modules';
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
  const [loaded, setLoaded] = useState<{ Module: LessonComponent; content: LessonContent }>();
  const content = loaded?.content;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([LESSON_MODULES[lesson.id]!(), loadContent<LessonContent>(lesson.id, 'en')]).then(
      ([module, text]) => alive && setLoaded({ Module: module.default, content: text }),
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
  if (!loaded) return (
    <div className="page-header loading" role="status">
      {!document.documentElement.hasAttribute('data-opening') && <>
        <h1>{lesson.title}</h1>
        <p>{lesson.summary}</p>
      </>}
      <p>{t('loading')}</p>
    </div>
  );
  const practice = modules.filter(m => m.lessons.includes(lesson.id));
  return <>
    <loaded.Module content={loaded.content} />
    {practice.length > 0 && <section className="journey-box"><h2>Apply this in the engineering studio</h2>
      <ul>{practice.map(m => <li key={m.id}><Link to={'/engineering/' + m.id}>{m.title}</Link> · {m.minutes} min</li>)}</ul>
    </section>}
  </>;
}
