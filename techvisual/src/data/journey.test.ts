import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { TOPICS } from './topics';
import { findDoc } from './catalog';
import { introductions, topicQuestions } from './firstSteps';
import { journey, studySequence } from './journey';
import { currentPath, resumeTarget } from './nextStudy';
import { findLesson, LESSONS, lessonPath } from '../lessons/registry';
import { findLab } from './labs';
import { roadmapListId } from './guidedRoadmaps';
import { emptyProgress, exportProgress, finishedStudy, importProgress, markSection, passWorkshop, SECTION_IDS, setCareerPath } from '../platform/progress/model';

const now = new Date('2026-12-11T12:00:00Z');

describe('guided study from either entry point', () => {
  it.each(CAREER_PATHS)('offers a decision, prerequisite chain and consistent time on $id', path => {
    const intro = introductions[path.id]!;
    expect(intro.choices[intro.answer]).toBeTruthy();
    expect(intro.why).toBeTruthy();
    const plan = journey(path.id, emptyProgress());
    expect(plan.current).toBe(plan.steps[0]);
    expect(plan.percent).toBe(0);
    expect(plan.minutes).toBe(plan.steps.reduce((sum, step) => sum + step.minutes, 0));
    const seen = new Set<string>();
    for (const step of plan.steps) {
      expect(step.minutes).toBeGreaterThan(0);
      expect(new Set(step.resources).size).toBe(step.resources.length);
      for (const key of step.resources) {
        expect(findDoc(key)?.url).toBeTruthy();
        const [kind, id] = key.split(':');
        const item = kind === 'lesson' ? findLesson(id!) : kind === 'lab' ? findLab(id) : undefined;
        for (const prior of item?.prerequisites ?? []) expect(seen.has('lesson:' + prior)).toBe(true);
        seen.add(key);
      }
    }
  });

  it('covers every published lesson and resumes a topic in prerequisite order', () => {
    const covered = new Set<string>();
    for (const topic of TOPICS) {
      const sequence = studySequence(topic.id);
      expect(topicQuestions[topic.id]).toBeTruthy();
      expect(resumeTarget({ ...emptyProgress(), studyTopic: topic.id })?.url).toBe(lessonPath(sequence[0]!));
      const seen = new Set<string>();
      for (const lesson of sequence) {
        expect(seen.has(lesson.id)).toBe(false);
        for (const id of lesson.prerequisites) expect(seen.has(id)).toBe(true);
        seen.add(lesson.id);
        if (lesson.topic === topic.id) covered.add(lesson.id);
      }
    }
    expect(covered).toEqual(new Set(LESSONS.map(l => l.id)));
  });

  it('keeps partial credit, quiz and workshop separate across backups, then selects the next lesson', () => {
    const id = 'variables-types-memory';
    const p = setCareerPath({ ...emptyProgress(), studyTopic: 'docker' }, 'ai-engineer');
    expect(p.studyTopic).toBeUndefined();
    expect(currentPath(p)?.next?.key).toBe('lesson:' + id);
    const passed = passWorkshop(p, id, now);
    expect(finishedStudy(passed, id)).toBe(false);
    const restored = importProgress(exportProgress(markSection(passed, id, 'quiz', now), now));
    if (!restored.ok) throw Error('Restore failed');
    const ctx = currentPath(restored.progress)!;
    expect(ctx.plan.done).toBe(0);
    expect(ctx.plan.percent).toBeGreaterThan(0);
    expect(ctx.next?.key).toBe('lesson:control-flow-functions');
    expect(resumeTarget(restored.progress)).toMatchObject({ url: ctx.next?.url, percent: ctx.plan.percent });
    const legacy = SECTION_IDS.reduce((p, s) => markSection(p, id, s, now), p);
    expect(currentPath(legacy)?.next?.key).toBe(ctx.next?.key);
  });

  it('carries the completed manual testing roadmap into automation', () => {
    const p = setCareerPath(emptyProgress(), 'qa-automation');
    expect(currentPath(p)?.next?.key).toBe('path:qa-engineer');
    p.checklists[roadmapListId('qa-engineer')] = journey('qa-engineer', p).steps.map(s => s.id);
    expect(currentPath(p)?.index).toBe(1);
  });
});
