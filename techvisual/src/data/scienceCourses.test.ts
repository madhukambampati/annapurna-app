import { describe, expect, it } from 'vitest';
import type { PanelModel } from '../lesson-kit/model';
import { sampleInputs } from '../lesson-kit/model';
import { challengePair } from '../lesson-kit/beginner/modelChallenge';
import { LESSON_PREVIEWS } from '../lesson-kit/beginner/lessonPredictions';
import { lessonPath, lessonsInTopic } from '../lessons/registry';
import { addAssessment, emptyProgress, toggleChecklistItem } from '../platform/progress/model';
import { findAssessment } from './assessments';
import { assessmentPool } from './assessmentBank';
import { CAREER_PATHS } from './careers';
import { journey, studySequence } from './journey';
import { afterLesson } from './lessonTarget';
import { roadmapListId } from './guidedRoadmaps';
import { findLab } from './labs';
import { findProject } from './projects';

const simulations = import.meta.glob<{ EXPERIMENT: PanelModel; BREAK_IT: PanelModel }>('../lessons/*/sim.ts');
const courses = CAREER_PATHS.filter(path => path.course);

describe('Computer Science learning journeys', () => {
  it('has three independent roadmaps and preserves the original programming links', () => {
    expect(courses.map(p => p.id)).toEqual(['data-structures', 'algorithms', 'quantum-computing']);
    const sequence = studySequence('data-structures');
    expect(sequence.map(l => l.id)).toEqual(['array-operations', 'stack-and-queue', 'linked-list', 'hashing',
      'binary-search-trees', 'graph-representations', 'priority-heaps']);
    expect(sequence.slice(1, 4).map(lessonPath)).toEqual(['/learn/programming/stacks-and-queues', '/learn/programming/linked-lists', '/learn/programming/hashing']);
    expect(afterLesson(sequence[0]!, emptyProgress()).studyTopic).toBe('data-structures');
    expect(afterLesson(sequence[3]!, emptyProgress(), 'data-structures').url).toBe(lessonPath(sequence[4]!));
    expect(afterLesson(sequence[3]!, emptyProgress()).url).toBe('/learn/programming/exceptions-and-error-handling');
  });

  it('keeps returning learners in Data Structures even when hashing unlocks a database lab', () => {
    const series = studySequence('data-structures');
    const progress = emptyProgress();
    for (const lesson of series.slice(1, 4)) {
      progress.lessons[lesson.id] = { sections: ['quiz'], workshopPassed: true };
    }
    expect(afterLesson(series[0]!, progress).url).toBe(lessonPath(series[4]!));
    for (const lesson of series.slice(4)) {
      progress.lessons[lesson.id] = { sections: ['quiz'], workshopPassed: true };
    }
    expect(afterLesson(series[3]!, progress, 'data-structures').url).toBe('/labs/structure-workbench');
    progress.labs['structure-workbench'] = { tasks: [], completedAt: '2026-12-13T00:00:00Z' };
    expect(afterLesson(series[3]!, progress, 'data-structures').url).toBe('/learn/data-structures#practice');
  });

  it.each(courses)('matches the roadmap, lab, independent assessment and project for $id', ({ id }) => {
    const series = studySequence(id);
    const assessment = findAssessment(id)!;
    const lab = findLab(assessment.practiceLab)!;
    const target = afterLesson(series.at(-1)!, emptyProgress());
    expect(target.url).toBe('/labs/' + lab.id);
    expect(lab.topic).toBe(id);
    const questions = assessmentPool(assessment);
    expect(new Set(questions.map(q => q.source.lessonId))).toEqual(new Set(series.map(l => l.id)));
    expect(new Set(questions.map(q => q.prompt)).size).toBe(questions.length);
    const { steps } = journey(id, emptyProgress());
    const keys = steps.flatMap(s => s.resources);
    expect(keys.filter(k => k.startsWith('lesson:'))).toEqual(series.map(l => 'lesson:' + l.id));
    expect(keys).toContain('lab:' + lab.id);
    expect(keys).toContain('interview:' + id);
    expect(keys).toContain('assessment:' + id);
    expect(steps.every(step => step.references?.length)).toBe(true);
    const project = findProject(keys.find(k => k.startsWith('project:'))!.slice(8))!;
    expect(project.paths).toContain(id);
    expect(project.starters).toHaveLength(1);

    const now = new Date('2026-12-13T00:00:00Z');
    const partial = steps.slice(0, -1).reduce((p, step) =>
      toggleChecklistItem(p, roadmapListId(id), step.id, now), emptyProgress());
    const passed = addAssessment(partial, { id, score: 11, total: 15, at: now.toISOString(), byTopic: {} }, now);
    expect(journey(id, passed).percent).toBeGreaterThan(journey(id, partial).percent);
    expect(journey(id, passed).percent).toBeLessThan(100);
  });

  for (const path of courses) {
    for (const { id } of lessonsInTopic(path.id).filter(l => l.topic === path.id)) {
      it('has a reachable repair, a prediction and bounded visual states for ' + id, async () => {
        expect(LESSON_PREVIEWS[id]?.question.reason).toBeTruthy();
        const { EXPERIMENT, BREAK_IT } = await simulations['../lessons/' + id + '/sim.ts']!();
        const { first, other } = challengePair(BREAK_IT);
        expect(first.result.status).toBe('ok');
        expect(other.result.status).not.toBe('ok');
        for (const model of [EXPERIMENT, BREAK_IT]) {
          const visuals = sampleInputs(model).map(input => model.evaluate(input).visual!);
          expect(new Set(visuals.map(v => JSON.stringify(v))).size).toBeGreaterThan(1);
          for (const visual of visuals) {
            if (visual.kind === 'slots') {
              for (const frame of visual.frames) {
                expect(frame.values.length).toBeGreaterThan(0);
                for (const index of frame.selected ?? []) expect(frame.values[index]).toBeDefined();
              }
            } else if (visual.kind === 'distribution') {
              for (const bar of visual.bars) {
                expect(bar.percent).toBeGreaterThanOrEqual(0);
                expect(bar.percent).toBeLessThanOrEqual(100);
              }
            } else {
              for (const edge of visual.links) {
                const from = visual.points[edge.from]!, to = visual.points[edge.to]!;
                expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeGreaterThan(30);
              }
            }
          }
        }
      });
    }
  }
});
