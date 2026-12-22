import { findLesson, lessonPath } from '../lessons/registry';
import { finishedStudy, type Progress } from '../platform/progress/model';
import { findStudyLink } from './studyLinks';
import { findPath, type CareerPath } from './careers';
import { isItemDone } from './completion';
import { journey, studySequence } from './journey';
import { afterLesson } from './lessonTarget';
import { withPrerequisites } from './sequence';
import { findSkill } from './skills';
import { findTopic } from './topics';
import type { ItemKey } from './types';

export function nextResource(resources: readonly ItemKey[], p: Progress) {
  const key = resources.find(key => key.startsWith('lesson:')
    ? !finishedStudy(p, key.slice(7))
    : !isItemDone(p, key));
  return key && findStudyLink(key);
}

// Skill resources are grouped by subject, not necessarily by learning order.
// Resolve the first unfinished activity without reopening work the learner already finished.
export function nextSkillResource(skillId: string, p: Progress) {
  const key = findSkill(skillId)?.resources.find(r => findStudyLink(r) && !isItemDone(p, r));
  return key && nextResource(withPrerequisites([key]), p);
}

export function currentPath(p: Progress, key?: string) {
  const path = findPath(p.studyPath ?? p.careerPath);
  return path && pathStudy(path, p, key);
}

// An opened roadmap may differ from the learner's saved follow or resume choice.
export function pathStudy(path: CareerPath, p: Progress, key?: string) {
  const plan = journey(path.id, p);
  const step = key && !plan.current?.resources.some(k => k === key)
    ? plan.steps.find(s => s.resources.some(k => k === key)) : plan.current;
  if (key && !step) return;
  const active = step ?? plan.steps.at(-1)!;
  const topics = plan.topics.filter(topic => topic.milestone === active.id);
  const topic = (key ? topics.find(t => t.resources.some(k => k === key)) : topics.find(t => !t.done)) ?? topics.at(-1)!;
  const index = plan.topics.indexOf(topic);
  // A milestone's practice and check belong to its last numbered step.
  const check = plan.topics.indexOf(topics.at(-1)!);
  const url = `/career-paths/${path.id}`;
  const checkUrl = active.done ? url : `${url}#milestone-${plan.topics[check]!.id}`;
  // On a lesson or lab, move forward within this step. On the roadmap, resume the first unfinished item.
  const start = key ? active.resources.findIndex(resource => resource === key) + 1 : 0;
  const next = active.done ? undefined : nextResource(active.resources.slice(start), p);
  return { path, plan, step: active, topic, index, check, url, checkUrl, next };
}

export function topicTarget(p: Progress, fallbackId?: string) {
  const topic = findTopic(p.studyTopic ?? '') ?? findTopic(fallbackId ?? '');
  if (!topic) return;
  const lessons = studySequence(topic.id);
  const target = lessons.find(l => !finishedStudy(p, l.id));
  if (target) return { title: target.title, url: lessonPath(target), topic, minutes: target.minutes };
  return { title: `Practise ${topic.name}`, url: `/learn/${topic.id}#practice`, topic };
}

export function resumeTarget(p: Progress) {
  const topic = topicTarget(p);
  if (topic) return { ...topic, label: topic.topic.name };
  const context = currentPath(p);
  if (context) {
    const { plan, path, next, checkUrl, topic, index } = context;
    return {
      label: path.title, percent: plan.percent,
      detail: plan.current ? `Step ${index + 1} of ${plan.topics.length} · ${topic.title}` : 'Roadmap checklist complete',
      title: next?.title ?? (plan.current ? 'Check your work for this step' : 'Review your portfolio checklist'),
      url: next?.url ?? checkUrl,
    };
  }
  const last = p.recent.map(r => findStudyLink(r.key)).find(Boolean);
  if (!last) return;
  if (last.kind === 'lesson') {
    const lesson = findLesson(last.key.slice(7))!;
    if (finishedStudy(p, lesson.id)) {
      const next = afterLesson(lesson, p);
      if (!next.endOfSequence) return { label: 'Up next', ...next };
    }
  }
  return { label: 'Recently viewed', title: last.title, url: last.url };
}
