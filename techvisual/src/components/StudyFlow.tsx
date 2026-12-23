import { Link, useLocation } from 'react-router-dom';
import { STUDY_LINKS } from '../data/studyLinks';
import { currentPath } from '../data/nextStudy';
import { afterLesson, type StudyTarget } from '../data/lessonTarget';
import { NextPreview } from './NextPreview';
import { courseSteps, studySequence } from '../data/journey';
import { findLabEntry } from '../data/labIndex';
import { findTopic } from '../data/topics';
import { findLesson } from '../lessons/registry';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { Icon } from './Icons';

export function StudyBanner() {
  const p = useProgress();
  const { pathname } = useLocation();
  const doc = STUDY_LINKS.find(d => d.url === pathname);
  if (!doc || doc.kind === 'topic' || doc.kind === 'path') return null;
  const topic = findTopic(p.studyTopic ?? '');
  if (topic && doc.kind === 'lesson') {
    const steps = courseSteps(topic.id);
    const index = steps.findIndex(({ lesson, prep }) => [lesson, ...prep].some(l => doc.key === `lesson:${l.id}`));
    if (index >= 0) return <aside className="study-banner">
      <div><strong>{topic.name}</strong> · {doc.key === `lesson:${steps[index]!.lesson.id}`
        ? `Step ${index + 1} of ${steps.length}` : `Background for step ${index + 1}`}</div>
      <Link to={`/learn/${topic.id}`}>View topic</Link>
    </aside>;
  }
  const ctx = currentPath(p, doc.key);
  if (!ctx) return null;
  const { path, url, topic: step, plan, index } = ctx;
  return <aside className="study-banner" data-testid="path-banner">
    <div><strong>{path.title}</strong> · Step {index + 1} of {plan.topics.length}
      <span> · {step.title}</span> · {plan.percent}%
    </div>
    <Link to={url}>View path</Link>
  </aside>;
}

export function NextStudy({ item, recap }: { item: string; recap?: string }) {
  const p = useProgress();
  const update = useProgressUpdate();
  const lesson = item.startsWith('lesson:') ? findLesson(item.slice(7)) : undefined;
  const lab = item.startsWith('lab:') ? findLabEntry(item.slice(4)) : undefined;
  const sequence = p.studyTopic && lesson ? studySequence(p.studyTopic) : [];
  const goal = lesson && sequence.some(entry => entry.id === lesson.id);
  const ctx = goal ? undefined : currentPath(p, item);
  let next: StudyTarget;
  if (ctx) {
    next = ctx.next ?? { url: ctx.checkUrl, title: ctx.step.done ? 'Review your roadmap' : `Check your work for step ${ctx.check + 1}` };
  } else if (lesson) {
    next = goal ? afterLesson(lesson, p, p.studyTopic, sequence) : afterLesson(lesson, p);
  } else if (lab) {
    next = { title: `Explore ${findTopic(lab.topic)!.name} practice`, url: `/learn/${lab.topic}#practice` };
  } else return null;
  if (recap === undefined) return <NextPreview next={next} />;
  return <aside className="resume finished" aria-label="Next learning activity" data-testid="study-next">
    <div>
      <strong className="ok-text">✓ {lesson ? 'Lesson' : 'Lab'} complete</strong>
      {ctx && <div>{ctx.path.title} · Step {ctx.index + 1} of {ctx.plan.topics.length} · {ctx.plan.percent}%</div>}
      <p className="study-recap">{recap}</p>
      <h3>Next · {next.title}</h3>
      {ctx && <Link to={ctx.url}>Back to your path</Link>}
    </div>
    <Link to={next.url} onClick={() => {
      if (next.studyTopic) update(progress => ({ ...progress, studyTopic: next.studyTopic }));
    }} className="btn btn--primary">Continue <Icon name="arrow"/></Link>
  </aside>;
}
