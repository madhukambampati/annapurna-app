import { describe, expect, it } from 'vitest';
import { assessmentSpec, checklistIds, labTasks, lessonSpec } from '../platform/progress/catalogue';
import { clearLab, emptyProgress, parseProgress, SECTION_IDS, type AssessmentAttempt } from '../platform/progress/model';
import { ASSESSMENTS } from './assessments';
import { CAREER_PATHS, findPath } from './careers';
import { journey } from './journey';
import { pathCriteria } from './pathCriteria';
import { SCENARIOS } from './scenarios';
import { STUDY_LINKS, findStudyLink } from './studyLinks';

const at = '2026-12-11T12:00:00.000Z';

function attempt(id: string, score?: number): AssessmentAttempt {
  const { total, topics } = assessmentSpec(id)!;
  const byTopic: AssessmentAttempt['byTopic'] = {};
  let remaining = total;
  let correct = score ?? total;
  for (const [topic, available] of Object.entries(topics)) {
    const count = Math.min(available, remaining);
    if (!count) break;
    byTopic[topic] = { correct: Math.min(correct, count), total: count };
    remaining -= count;
    correct -= byTopic[topic]!.correct;
  }
  return { id, score: score ?? total, total, at, byTopic };
}

// Use real catalogue requirements and run the fixture through storage validation.
function completedProgress() {
  const p = emptyProgress();
  for (const { key, kind } of STUDY_LINKS) {
    const id = key.slice(kind.length + 1);
    if (kind === 'lesson') {
      const total = lessonSpec(id)!.questions;
      p.lessons[id] = { sections: [...SECTION_IDS] };
      p.quizzes['lesson-' + id] = { attempts: 1, total, best: total, last: at };
    }
    if (kind === 'lab') p.labs[id] = { tasks: [...labTasks(id)!], completedAt: at };
    if (kind === 'scenario') p.scenarios[id] = { solvedAt: at, hintsUsed: 0, wrongAttempts: 0 };
    if (kind === 'assessment') p.assessments.push(attempt(id));
    if (kind === 'project' || kind === 'workplace' || kind === 'path') {
      const list = (kind === 'path' ? 'roadmap' : kind) + '-' + id;
      p.checklists[list] = [...checklistIds(list)!];
    }
  }
  return parseProgress(p);
}

describe('published path completion criteria', () => {
  const complete = completedProgress();
  it.each(CAREER_PATHS)('requires published, attainable evidence on $id', path => {
    const rows = pathCriteria(path, emptyProgress());
    expect(rows.map(row => row.text)).toEqual(path.completion);
    for (const row of rows) {
      expect(row.met).toBe(false);
      expect(row.items.length).toBeGreaterThan(0);
      for (const { key, done } of row.items) {
        expect(findStudyLink(key)?.url, key).toBeTruthy();
        expect(done).toBe(false);
      }
    }
    const assessment = ASSESSMENTS.find(a => a.pathId === path.id)!;
    expect(rows.at(-1)?.items).toEqual([{ key: 'assessment:' + assessment.id, done: false }]);
    expect(pathCriteria(path, complete).filter(row => !row.met)).toEqual([]);
  });

  it('connects all eight Data Scientist milestones to the required evidence and assessment', () => {
    const path = findPath('data-scientist')!;
    const fresh = emptyProgress();
    const steps = journey(path.id, fresh).steps;
    expect(steps).toHaveLength(8);
    const rows = pathCriteria(path, fresh);
    expect(rows.map(row => row.items.length)).toEqual([8, 2, 1, 1]);
    expect(steps.flatMap(step => step.resources).sort()).toEqual(rows.slice(0, 3).flatMap(r => r.items.map(i => i.key)).sort());
    expect(assessmentSpec(path.id)).toEqual({ total: 15, topics: { 'data-science': 20 } });
    expect(ASSESSMENTS.find(a => a.pathId === path.id)?.practiceLab).toBe('checkout-experiment');

    const p = parseProgress(complete);
    p.quizzes['lesson-ab-testing']!.best = 3;
    p.assessments = [attempt(path.id, 10)];
    expect(pathCriteria(path, p).map(row => row.met)).toEqual([false, true, true, false]);
    p.quizzes['lesson-ab-testing']!.best = 4;
    p.assessments = [attempt(path.id, 11)];
    expect(pathCriteria(path, p).every(row => row.met)).toBe(true);
  });

  it('counts both ETL labs independently from self-reported steps and a retained best score', () => {
    const path = findPath('etl-testing')!;
    const p = clearLab(complete, 'pipeline-replay');
    p.assessments = [attempt(path.id, 10)];
    expect(pathCriteria(path, p).map(r => r.met)).toEqual([false, false]);
    p.assessmentBests = [attempt(path.id, 11)];
    const criteria = pathCriteria(path, parseProgress(p));
    expect(criteria.map(r => r.met)).toEqual([false, true]);
    expect(criteria[0]?.items).toEqual([
      { key: 'lab:etl-reconciliation', done: true }, { key: 'lab:pipeline-replay', done: false },
    ]);
  });

  it('requires the stated quiz score as well as completed study', () => {
    const path = findPath('qa-engineer')!;
    const id = 'sql-tables-joins';
    const p = completedProgress();
    const quiz = p.quizzes['lesson-' + id]!;
    quiz.best = 3;
    expect(pathCriteria(path, p)[0]?.met).toBe(false);
    quiz.best = 4;
    expect(pathCriteria(path, p)[0]?.met).toBe(true);
    p.lessons[id] = { sections: ['quiz'] };
    expect(pathCriteria(path, p)[0]?.met).toBe(false);
    p.lessons[id].workshopPassed = true;
    expect(pathCriteria(path, p)[0]?.met).toBe(true);
  });

  it('covers every Linux, network and Kubernetes incident in the SRE criterion', () => {
    const expected = SCENARIOS.filter(s => ['linux', 'networking', 'kubernetes'].includes(s.topic));
    const actual = pathCriteria(findPath('sre')!, emptyProgress())[1]!.items;
    expect(actual.map(item => item.key).sort()).toEqual(expected.map(s => 'scenario:' + s.id).sort());
  });

  it('uses the serving assessment’s six out of eight threshold', () => {
    const path = findPath('inference-engineering')!;
    const result = (n: number) => pathCriteria(path, { ...emptyProgress(), assessments: [attempt(path.id, n)] }).at(-1)?.met;
    expect(result(5)).toBe(false);
    expect(result(6)).toBe(true);
  });
});
