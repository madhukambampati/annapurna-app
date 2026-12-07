/**
 * The searchable catalogue: one SearchDoc per published page. Planned items
 * are not included (they have no page).
 */
import { LESSONS, lessonPath } from '../lessons/registry';
import type { SearchDoc } from '../platform/search/search';
import { ASSESSMENTS, assessmentPath } from './assessments';
import { CAREER_PATHS, findPath } from './careers';
import { COMPARISONS, comparisonPath } from './comparisons';
import { INTERVIEW_SETS, interviewPath } from './interviews';
import { LABS, labPath } from './labs';
import { PROJECTS, projectPath } from './projects';
import { TICKETS, ticketPath } from './workplace';
import { SCENARIOS, scenarioPath } from './scenarios';
import { TOPICS } from './topics';
import { itemKey, type ItemKind } from './types';

const docs: SearchDoc[] = [
  ...TOPICS.map((t): SearchDoc => ({ key: itemKey('topic', t.id), kind: 'topic', title: t.name, summary: t.summary, tags: t.planned.map((p) => p.title), url: `/learn/${t.id}`, topic: t.id })),
  ...CAREER_PATHS.map((p): SearchDoc => ({ key: itemKey('path', p.id), kind: 'path', title: p.title, summary: p.summary, tags: ['career path', 'roadmap', ...p.tools], url: `/career-paths/${p.id}` })),
  ...LESSONS.map((l): SearchDoc => ({ key: itemKey('lesson', l.id), kind: 'lesson', title: l.title, summary: l.summary, tags: l.tags, url: lessonPath(l), level: l.level, topic: l.topic })),
  ...LABS.map((l): SearchDoc => ({ key: itemKey('lab', l.id), kind: 'lab', title: l.title, summary: l.summary, tags: l.tags, url: labPath(l.id), level: l.level, topic: l.topic })),
  ...SCENARIOS.map((s): SearchDoc => ({ key: itemKey('scenario', s.id), kind: 'scenario', title: s.title, summary: s.summary, tags: s.tags, url: scenarioPath(s), level: s.level, topic: s.topic })),
  ...COMPARISONS.map((c): SearchDoc => ({ key: itemKey('compare', c.id), kind: 'compare', title: c.title, summary: c.summary, tags: [...c.tags, ...c.options], url: comparisonPath(c.id), level: c.level, topic: c.topic })),
  ...INTERVIEW_SETS.map((s): SearchDoc => ({ key: itemKey('interview', s.pathId), kind: 'interview', title: `${findPath(s.pathId)!.title} interview questions`, summary: s.intro, tags: ['interview', ...s.questions.map((q) => q.question)], url: interviewPath(s.pathId) })),
  ...ASSESSMENTS.map((a): SearchDoc => ({ key: itemKey('assessment', a.id), kind: 'assessment', title: `${a.title} assessment`, summary: a.summary, tags: ['assessment', 'test', 'quiz', ...a.topics], url: assessmentPath(a.id) })),
  ...PROJECTS.map((p): SearchDoc => ({ key: itemKey('project', p.id), kind: 'project', title: p.title, summary: p.summary, tags: [...p.tags, 'portfolio'], url: projectPath(p.id), level: p.level, topic: p.topic })),
  ...TICKETS.map((t): SearchDoc => ({ key: itemKey('workplace', t.id), kind: 'workplace', title: t.title, summary: t.summary, tags: [t.role, t.key], url: ticketPath(t.id), level: t.level, topic: t.topic })),
];

export const CATALOG: readonly SearchDoc[] = docs;

const PRACTICE_KINDS: readonly ItemKind[] = ['lab', 'scenario', 'project', 'compare'];

export const practiceForTopic = (topic: string) => CATALOG.filter((d) => d.topic === topic && PRACTICE_KINDS.includes(d.kind));

export const findDoc = (key: string) => CATALOG.find((d) => d.key === key);
