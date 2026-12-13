import { Link, useLocation } from 'react-router-dom';
import { STUDY_LINKS } from '../data/studyLinks';
import { currentPath, topicTarget } from '../data/nextStudy';
import { studySequence } from '../data/journey';
import { findLab } from '../data/labs';
import { findTopic } from '../data/topics';
import { findLesson } from '../lessons/registry';
import { useProgress } from '../platform/progress/store';
import { Icon } from './Icons';

export function StudyBanner() {
  const p = useProgress();
  const { pathname } = useLocation();
  const doc = STUDY_LINKS.find(d => d.url === pathname);
  if (!doc || doc.kind === 'topic' || doc.kind === 'path') return null;
  const topic = findTopic(p.studyTopic ?? '');
  if (topic && doc.kind === 'lesson') {
    const sequence = studySequence(topic.id);
    const index = sequence.findIndex(l => doc.key === `lesson:${l.id}`);
    if (index >= 0) return <aside className="study-banner">
      <strong>{topic.name}</strong> · Lesson {index + 1} of {sequence.length}
      <Link to={`/learn/${topic.id}`}>View topic</Link>
    </aside>;
  }
  const ctx = currentPath(p, doc.key);
  if (!ctx) return null;
  const { path, url, step, plan, index } = ctx;
  return <aside className="study-banner" data-testid="path-banner">
    <div><strong>{path.title}</strong> · Step {index + 1} of {plan.steps.length}
      <span> · {step.title} · {plan.percent}%</span>
    </div>
    <Link to={url}>View path</Link>
  </aside>;
}

export function NextStudy({ item, recap }: { item: string; recap: string }) {
  const p = useProgress();
  const lesson = item.startsWith('lesson:') ? findLesson(item.slice(7)) : undefined;
  const lab = item.startsWith('lab:') ? findLab(item.slice(4)) : undefined;
  const goal = p.studyTopic && studySequence(p.studyTopic).some(l => l === lesson);
  const ctx = goal ? undefined : currentPath(p, item);
  const fallback = topicTarget({ ...p, studyTopic: goal ? p.studyTopic : undefined }, lesson?.topic ?? lab?.topic);
  const next = ctx
    ? ctx.next ?? { url: ctx.checkUrl, title: ctx.step.done ? 'Review your roadmap' : `Check your work for step ${ctx.index + 1}` }
    : fallback;
  if (!next) return null;
  return <aside className="resume finished" aria-label="Next learning activity" data-testid="study-next">
    <div>
      <strong className="ok-text">✓ {lesson ? 'Lesson' : 'Lab'} complete</strong>
      {ctx && <div>{ctx.path.title} · Step {ctx.index + 1} of {ctx.plan.steps.length} · {ctx.plan.percent}%</div>}
      <p className="study-recap">{recap}</p>
      <h3>Next · {next.title}</h3>
      {ctx && <Link to={ctx.url}>Back to your path</Link>}
    </div>
    <Link to={next.url} className="btn btn--primary">Continue <Icon name="arrow"/></Link>
  </aside>;
}
